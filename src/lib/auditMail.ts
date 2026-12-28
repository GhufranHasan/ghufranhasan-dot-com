import 'server-only'

export const cleanEnvValue = (value: string | undefined) =>
  value?.trim().replace(/^['"]|['"]$/g, '') || ''

export const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      })[character] ?? character
  )

export async function sendEmail(
  payload: { from: string; to: string; subject: string; html: string },
  key?: string
) {
  const apiKey = cleanEnvValue(process.env.RESEND_API_KEY)
  if (!apiKey) return false

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(key ? { 'Idempotency-Key': key } : {}),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    })

    if (!response.ok) {
      console.error('Audit email delivery failed with status', response.status)

      // If domain verification failed (403), fallback to onboarding@resend.dev
      if (!key && response.status === 403 && payload.from !== 'onboarding@resend.dev') {
        const retry = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...payload, from: 'onboarding@resend.dev' }),
          signal: AbortSignal.timeout(10_000),
        })
        return retry.ok
      }

      return false
    }

    return true
  } catch {
    console.error('Audit email network error')
    return false
  }
}
