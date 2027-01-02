import 'server-only'

import { supabaseAdminRequest } from '@/lib/supabase/admin'
import {
  canUseLocalStorage,
  saveLocalAuditRequest,
  updateLocalAuditRequestStatus,
  deleteLocalAuditRequest,
} from '@/lib/storage/localStore'

export type AuditRequestRecord = {
  id: string
  name: string | null
  email: string
  linkedin_url: string
  website_url: string | null
  agency_service: string | null
  business_type: string | null
  average_client_value: string | null
  current_lead_source: string | null
  traffic_snapshot?: string | null
  desired_website_action?: string | null
  main_problem: string | null
  desired_outcome: string | null
  timeline: string | null
  implementation_budget: string | null
  engagement_intent: string
  what_tried?: string | null
  review_owner_pending?: boolean | null
  review_confirmation_pending?: boolean | null
  status: string
  created_at: string
  updated_at?: string
}

export type CreateAuditRequestInput = {
  name: string
  email: string
  linkedinUrl: string
  websiteUrl: string
  agencyService: string
  businessType: string
  averageClientValue: string
  currentLeadSource: string
  trafficSnapshot: string
  desiredWebsiteAction: string
  mainProblem: string
  desiredOutcome: string
  timeline: string
  implementationBudget: string
  engagementIntent: string
  whatTried: string
}

export async function createAuditRequest(input: CreateAuditRequestInput, id: string) {
  const fields = {
    name: input.name,
    email: input.email,
    linkedin_url: input.linkedinUrl,
    website_url: input.websiteUrl,
    agency_service: input.agencyService,
    business_type: input.businessType,
    average_client_value: input.averageClientValue,
    current_lead_source: input.currentLeadSource,
    traffic_snapshot: input.trafficSnapshot,
    desired_website_action: input.desiredWebsiteAction,
    main_problem: input.mainProblem,
    desired_outcome: input.desiredOutcome,
    timeline: input.timeline,
    implementation_budget: input.implementationBudget,
    engagement_intent: input.engagementIntent,
    what_tried: input.whatTried,
  }
  if (canUseLocalStorage() && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return { row: saveLocalAuditRequest(input), inserted: true }
  }
  const [inserted] = await supabaseAdminRequest<AuditRequestRecord[]>('audit_requests', {
    method: 'POST', query: 'on_conflict=id',
    prefer: 'resolution=ignore-duplicates,return=representation',
    body: { id, ...fields, status: 'new', review_owner_pending: true, review_confirmation_pending: true },
  })
  if (inserted?.id === id) return { row: inserted, inserted: true }
  const [row] = await supabaseAdminRequest<AuditRequestRecord[]>('audit_requests', { query: `id=eq.${id}` })
  if (!row) throw new Error('Unconfirmed save')
  if (Object.entries(fields).some(([k, value]) => row[k as keyof typeof fields] !== value)) return null
  return { row, inserted: false }
}

export const auditRequestStatuses = [
  'new',
  'reviewed',
  'audit_sent',
  'call_booked',
  'converted',
  'not_fit',
] as const

export type AuditRequestStatus = (typeof auditRequestStatuses)[number]

export async function updateAuditRequestStatus(
  id: string,
  status: AuditRequestStatus
) {
  try {
    const [updatedRequest] = await supabaseAdminRequest<AuditRequestRecord[]>(
      'audit_requests',
      {
        method: 'PATCH',
        query: `id=eq.${id}`,
        prefer: 'return=representation',
        body: {
          status,
          updated_at: new Date().toISOString(),
        },
      }
    )

    if (updatedRequest?.id) {
      return updatedRequest
    }
  } catch (error) {
    console.warn(
      '[Audit Requests] Supabase update failed, attempting local update:',
      error instanceof Error ? error.message : error
    )
  }

  const localUpdated = updateLocalAuditRequestStatus(id, status)
  if (localUpdated) return localUpdated

  throw new Error('Could not find or update the Funnel Review application')
}

export async function deleteAuditRequest(id: string) {
  try {
    const deletedRequests = await supabaseAdminRequest<AuditRequestRecord[]>(
      'audit_requests',
      {
        method: 'DELETE',
        query: `id=eq.${id}`,
        prefer: 'return=representation',
      }
    )

    if (deletedRequests?.[0]) return deletedRequests[0]
  } catch (error) {
    console.warn(
      '[Audit Requests] Supabase delete failed, attempting local delete:',
      error instanceof Error ? error.message : error
    )
  }

  return deleteLocalAuditRequest(id)
}
