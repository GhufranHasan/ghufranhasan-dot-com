import { NextRequest, NextResponse } from 'next/server'
import {
  auditRequestStatuses,
  deleteAuditRequest,
  updateAuditRequestStatus,
  type AuditRequestStatus,
} from '@/lib/supabase/auditRequests'
import { isDashboardAuthenticated } from '@/lib/dashboard/auth'
import { deliverFreeReview, pendingReview } from '@/lib/supabase/freeReviews'
import {
  readJsonObject,
  hasJsonContentType,
  isPayloadTooLarge,
  isSameOriginRequest,
} from '@/lib/security/request'

const validStatuses = new Set<string>(auditRequestStatuses)

const cleanText = (value: unknown, maxLength: number) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 })
  }

  if (!hasJsonContentType(request) || isPayloadTooLarge(request, 1_024)) {
    return NextResponse.json({ error: 'Invalid dashboard update request.' }, { status: 400 })
  }

  const isAuthenticated = await isDashboardAuthenticated()

  if (!isAuthenticated) {
    return NextResponse.json({ error: 'Dashboard access required.' }, { status: 401 })
  }

  const { id } = await context.params
  const body = await readJsonObject(request, 1_024)
  if (!body) return NextResponse.json({ error: 'Invalid dashboard update request.' }, { status: 400 })
  const status = cleanText(body.status, 80)

  if (isUuid(id) && body.action === 'retry-review-email') {
    try {
      const row = await pendingReview(id)
      if (!row) return NextResponse.json({ error: 'Review not found.' }, { status: 404 })
      if (row.name) {
        const { deliverQualifiedRequest } = await import('@/lib/supabase/qualifiedMail')
        if (await deliverQualifiedRequest(row)) return NextResponse.json({ accepted: true })
      } else if (await deliverFreeReview(row)) return NextResponse.json({ accepted: true })
    } catch {
      console.error('Could not confirm review email delivery.')
    }
    return NextResponse.json({ error: 'Email still pending. Check Resend before retrying.' }, { status: 503 })
  }

  if (!isUuid(id) || !validStatuses.has(status)) {
    return NextResponse.json(
      { error: 'Choose a valid review status.' },
      { status: 400 }
    )
  }

  try {
    const updatedRequest = await updateAuditRequestStatus(
      id,
      status as AuditRequestStatus
    )

    return NextResponse.json({ auditRequest: updatedRequest })
  } catch (error) {
    console.error('Dashboard audit status update error:', error)

    return NextResponse.json(
      { error: 'The review status could not be updated.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 })
  }

  const isAuthenticated = await isDashboardAuthenticated()

  if (!isAuthenticated) {
    return NextResponse.json({ error: 'Dashboard access required.' }, { status: 401 })
  }

  const { id } = await context.params

  if (!isUuid(id)) {
    return NextResponse.json(
      { error: 'Choose a valid Funnel Review application.' },
      { status: 400 }
    )
  }

  try {
    const deletedRequest = await deleteAuditRequest(id)

    return NextResponse.json({ deleted: Boolean(deletedRequest), id })
  } catch (error) {
    console.error('Dashboard audit delete error:', error)

    return NextResponse.json(
      { error: 'The Funnel Review application could not be deleted.' },
      { status: 500 }
    )
  }
}
