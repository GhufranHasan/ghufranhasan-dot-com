import { NextRequest, NextResponse } from 'next/server'
import {
  averageClientValues,
  budgetsForIntent,
  businessTypes,
  currentLeadSources,
  desiredOutcomes,
  desiredWebsiteActions,
  engagementIntents,
  improvementTimelines,
  implementationBudgets,
  mainProblems,
  trafficSnapshots,
} from '@/data/auditOptions'
import { createAuditRequest } from '@/lib/supabase/auditRequests'
import { enquiryOptions } from '@/data/enquiries'
import { buildLeadContext } from '@/lib/lead-scoring'
import {
  getClientIp,
  readJsonObject,
  hasJsonContentType,
  isPayloadTooLarge,
  isSameOriginRequest,
} from '@/lib/security/request'

import { isEnquiryRateLimited, intakeRetryAfter } from '@/lib/security/enquiry'
import { validate } from '@/lib/freeReview'
import { deliverQualifiedRequest } from '@/lib/supabase/qualifiedMail'
import { randomUUID } from 'node:crypto'

const validBusinessTypes = new Set<string>(businessTypes)
const validAverageClientValues = new Set<string>(averageClientValues)
const validCurrentLeadSources = new Set<string>(currentLeadSources)
const validTrafficSnapshots = new Set<string>(trafficSnapshots)
const validDesiredWebsiteActions = new Set<string>(desiredWebsiteActions)
const validMainProblems = new Set<string>(mainProblems)
const validDesiredOutcomes = new Set<string>(desiredOutcomes)
const validTimelines = new Set<string>(improvementTimelines)
const validImplementationBudgets = new Set<string>(implementationBudgets)
const validEngagementIntents = new Set<string>([
  ...engagementIntents,
  ...enquiryOptions.map((option) => option.storageLabel),
])

const lengths: Record<string, number> = {
  name: 100, email: 254, linkedinUrl: 512, websiteUrl: 2048, agencyService: 180,
  businessType: 80, averageClientValue: 80, currentLeadSource: 120, trafficSnapshot: 120,
  desiredWebsiteAction: 120, mainProblem: 160, desiredOutcome: 160, timeline: 80,
  implementationBudget: 80, engagementIntent: 120, whatTried: 700, company: 200,
}
function invalid([key, value]: [string, unknown]) {
  if (key === 'signals') return !value || typeof value !== 'object' || Array.isArray(value) ||
    Object.keys(value).some(k => !['intentScores', 'attribution'].includes(k))
  return !Object.hasOwn(lengths, key) || typeof value !== 'string' || value.length > lengths[key] ||
    /\p{Cc}/u.test(key === 'whatTried' ? value.replace(/[\r\n\t]/g, '') : value)
}
const cleanText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
function limited(seconds: number) {
  return NextResponse.json({ error: `Too many requests. Retry in ${Math.ceil(seconds / 60)} min. Your entries are still here.` },
    { status: 429, headers: { 'Retry-After': String(seconds) } })
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 })
    }

    if (!hasJsonContentType(request) || isPayloadTooLarge(request, 16_384)) {
      return NextResponse.json({ error: 'Invalid enquiry request.' }, { status: 400 })
    }

    const ip = getClientIp(request)
    if (isEnquiryRateLimited(ip)) return limited(60)
    const body = await readJsonObject(request, 16_384)
    if (!body || Object.entries(body).some(invalid))
      return NextResponse.json({ error: 'Check the length and format of your entries.' }, { status: 400 })
    if (body.company)
      return NextResponse.json({ error: 'Please disable autofill for the hidden company field and retry.' }, { status: 400 })
    const key = request.headers.get('idempotency-key')?.toLowerCase() ?? randomUUID()
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(key))
      return NextResponse.json({ error: 'Invalid request reference.' }, { status: 400 })

    const name = cleanText(body.name).replace(/\s+/g, ' ')
    const email = cleanText(body.email).toLowerCase()
    const linkedinUrl = cleanText(body.linkedinUrl)
    const websiteUrl = cleanText(body.websiteUrl)
    const agencyService = cleanText(body.agencyService)
    const businessType = cleanText(body.businessType)
    const averageClientValue = cleanText(body.averageClientValue)
    const currentLeadSource = cleanText(body.currentLeadSource)
    const trafficSnapshot = cleanText(body.trafficSnapshot)
    const desiredWebsiteAction = cleanText(body.desiredWebsiteAction)
    const mainProblem = cleanText(body.mainProblem)
    const desiredOutcome = cleanText(body.desiredOutcome)
    const timeline = cleanText(body.timeline)
    const implementationBudget = cleanText(body.implementationBudget)
    const engagementIntent = cleanText(body.engagementIntent)
    const whatTried = cleanText(body.whatTried)

    if (
      !name ||
      !email ||
      !linkedinUrl ||
      !agencyService ||
      !validBusinessTypes.has(businessType) ||
      !validAverageClientValues.has(averageClientValue) ||
      !validCurrentLeadSources.has(currentLeadSource) ||
      !validTrafficSnapshots.has(trafficSnapshot) ||
      !validDesiredWebsiteActions.has(desiredWebsiteAction) ||
      !validMainProblems.has(mainProblem) ||
      !validDesiredOutcomes.has(desiredOutcome) ||
      !validTimelines.has(timeline) ||
      !validImplementationBudgets.has(implementationBudget) ||
      !validEngagementIntents.has(engagementIntent) ||
      !whatTried
    ) {
      return NextResponse.json(
        { error: 'Please complete the required fields with valid information.' },
        { status: 400 }
      )
    }

    const { fields, data } = validate({ email, linkedinUrl, websiteUrl })
    if (Object.keys(fields).length)
      return NextResponse.json({ error: Object.values(fields)[0] }, { status: 400 })

    const explicitOffer = enquiryOptions.find((option) => option.storageLabel === engagementIntent)
    if (explicitOffer && !budgetsForIntent(explicitOffer.value).includes(implementationBudget)) {
      return NextResponse.json(
        {
          error:
            'Choose a budget matching the selected paid service, or switch to the free review.',
        },
        { status: 400 }
      )
    }

    const wait = await intakeRetryAfter(ip, email, key)
    if (wait) return limited(wait)
    const saved = await createAuditRequest({
      name,
      email,
      linkedinUrl: data.linkedinUrl,
      websiteUrl: data.websiteUrl ?? '',
      agencyService,
      businessType,
      averageClientValue,
      currentLeadSource,
      trafficSnapshot,
      desiredWebsiteAction,
      mainProblem,
      desiredOutcome,
      timeline,
      implementationBudget,
      engagementIntent,
      whatTried,
    }, key)
    if (!saved) return NextResponse.json({ error: 'Changed request. Please retry with a new reference.' }, { status: 409 })
    const requestedOffer = explicitOffer ?? enquiryOptions[0]
    const savedRequest = saved.row
    let emailsSent = savedRequest.review_owner_pending === false && savedRequest.review_confirmation_pending === false
    if (saved.inserted) {
      try {
        emailsSent = await deliverQualifiedRequest(savedRequest, buildLeadContext(body.signals, request.headers))
      } catch {
        console.error('Enquiry saved. Check pending mail in Leads.')
      }
    }

    return NextResponse.json(
      {
        message: `Your ${requestedOffer.label} request has been received.`,
        id: savedRequest.id,
        emailsSent,
      },
      { status: 201 }
    )
  } catch {
    console.error('Unable to confirm enquiry storage.')
    return NextResponse.json({ error: 'Your request could not be saved right now. Please try again in a moment.' }, { status: 500 })
  }
}
