export type Fields = { email: string; linkedinUrl: string; websiteUrl: string }
export type Issues = Partial<Record<keyof Fields, string>>
export type Review = {
  engagementIntent: 'Free Funnel Review'
  email: string
  linkedinUrl: string
  websiteUrl: string | null
}
export type ReviewResult = { status: 'saved' | 'error'; fields?: Issues; retryAfter?: number }

export const empty: Fields = { email: '', linkedinUrl: '', websiteUrl: '' }
export const fieldNames = ['email', 'linkedinUrl', 'websiteUrl'] as const
export const limits = { email: 254, linkedinUrl: 512, websiteUrl: 2048 }
export const errors = {
  email: 'Enter a valid email address for your review.',
  linkedinUrl: 'Enter a LinkedIn profile link such as https://www.linkedin.com/in/your-name.',
  websiteUrl: 'Enter a full http or https website URL, or leave it blank.',
}

function webURL(s: string) {
  if (!/^https?:\/\/[^/?#]/i.test(s) || /[\s\\]/.test(s) || /[\p{Cc}]/u.test(s)) return null
  try {
    const u = new URL(s)
    if (
      u.username ||
      u.password ||
      !u.hostname.includes('.') ||
      u.hostname.split('.').some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
    )
      return null
    return u
  } catch {
    return null
  }
}

function validProfilePath(path: string) {
  try {
    return /^\/in\/[\p{L}\p{M}\p{N}_-]+\/?$/iu.test(decodeURIComponent(path)) && !/%2f/i.test(path)
  } catch {
    return false
  }
}

export function validate(values: Fields): { data: Review; fields: Issues } {
  const fields: Issues = {}
  const email = values.email.trim(),
    profile = values.linkedinUrl.trim(),
    website = values.websiteUrl.trim()
  const linkedin = webURL(profile)
  const emailPattern =
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i
  if (email.length > limits.email || !emailPattern.test(email) || /^\.|\.@|\.\./.test(email))
    fields.email = errors.email
  if (
    profile.length > limits.linkedinUrl ||
    !linkedin ||
    linkedin.protocol !== 'https:' ||
    !/^(?:[a-z0-9-]+\.)*linkedin\.com$/i.test(linkedin.hostname) ||
    linkedin.port ||
    !validProfilePath(linkedin.pathname)
  )
    fields.linkedinUrl = errors.linkedinUrl
  if (website && (website.length > limits.websiteUrl || !webURL(website)))
    fields.websiteUrl = errors.websiteUrl
  const linkedinUrl =
    linkedin && !fields.linkedinUrl ? linkedin.origin + linkedin.pathname : profile
  return {
    data: {
      engagementIntent: 'Free Funnel Review',
      email,
      linkedinUrl,
      websiteUrl: website || null,
    },
    fields,
  }
}

export async function sendReview(
  data: Review,
  key: string,
  signal: AbortSignal
): Promise<ReviewResult> {
  const response = await fetch('/api/reviews/free', {
    method: 'POST',
    credentials: 'same-origin',
    mode: 'same-origin',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(data),
    signal,
  })
  if (response.status === 429) return { status: 'error', retryAfter: Number(response.headers.get('retry-after')) || 60 }
  const result = await response.json()
  if (response.status === 200 && result.status === 'saved') return { status: 'saved' }
  return { status: 'error', fields: response.status === 422 ? result.fields : undefined }
}
