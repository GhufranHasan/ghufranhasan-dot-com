import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { isSocialSettings } from '@/data/socialLinks'
import { isDashboardAuthenticated } from '@/lib/dashboard/auth'
import { hasJsonContentType, isSameOriginRequest, readJsonObject } from '@/lib/security/request'
import { getSocialSettings, SOCIAL_SETTINGS_CACHE_TAG, updateSocialSettings } from '@/lib/supabase/socialSettings'

const privateHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: privateHeaders })

export async function GET() {
  if (!await isDashboardAuthenticated()) return json({ error: 'Dashboard access required.' }, 401)
  try {
    return json(await getSocialSettings())
  } catch {
    return json({ error: 'Social settings storage is unavailable. Check the database setup.' }, 503)
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOriginRequest(request)) return json({ error: 'Request origin is not allowed.' }, 403)
  if (!await isDashboardAuthenticated()) return json({ error: 'Dashboard access required.' }, 401)
  if (!hasJsonContentType(request)) return json({ error: 'A JSON settings object is required.' }, 400)
  const body = await readJsonObject(request, 4_096)
  if (!body || Object.keys(body).length !== 2 || !isSocialSettings(body.settings)
    || typeof body.version !== 'number' || !Number.isInteger(body.version)
    || body.version < 1 || body.version >= 2_147_483_647) {
    return json({ error: 'Provide a valid visibility setting for every platform and the current version.' }, 400)
  }
  try {
    const record = await updateSocialSettings(body.settings, body.version)
    if (!record) return json({ error: 'Settings changed in another tab. Reload the latest settings before saving.' }, 409)
    let published = true
    try {
      revalidateTag(SOCIAL_SETTINGS_CACHE_TAG, { expire: 0 })
      revalidatePath('/', 'layout')
    } catch {
      published = false
      console.error('Social settings saved; public cache refresh needs attention.')
    }
    return json({ ...record, published })
  } catch {
    return json({ error: 'Settings could not be saved. Your draft has been kept; check the database connection.' }, 503)
  }
}
