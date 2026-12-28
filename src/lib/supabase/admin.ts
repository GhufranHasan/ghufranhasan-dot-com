import 'server-only'

type SupabaseAdminRequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: string
  prefer?: string
  cache?: { revalidate: number; tags: string[] }
}

function normalizeEnvValue(value: string) {
  return value.trim().replace(/^['"]|['"]$/g, '')
}

function adminHeaders(key: string): Record<string, string> {
  // Opaque secret keys are API keys, not bearer JWTs.
  if (/^sb_secret_[^\s]+$/.test(key)) return { apikey: key }

  // This is only a configuration check. Supabase verifies the legacy JWT.
  const parts = key.split('.')
  if (parts.length === 3) {
    try {
      const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'))
      if (claims?.role === 'service_role') {
        return { apikey: key, Authorization: `Bearer ${key}` }
      }
    } catch {
      // Do not expose any part of a malformed key in diagnostics.
    }
  }
  console.error('Supabase admin configuration requires a secret key or legacy service_role key.')
  throw new Error('Invalid Supabase admin configuration')
}

function getSupabaseRestUrl(table: string, query?: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Supabase admin environment variables are not configured')
  }

  const cleanSupabaseUrl = normalizeEnvValue(supabaseUrl)
  const cleanServiceRoleKey = normalizeEnvValue(serviceRoleKey)

  let parsedUrl: URL

  try {
    parsedUrl = new URL(cleanSupabaseUrl)
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL must be a valid https://...supabase.co URL')
  }

  if (parsedUrl.protocol !== 'https:' || !parsedUrl.hostname.endsWith('.supabase.co')) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL must use the https://PROJECT_REF.supabase.co format')
  }

  const requestUrl = new URL(`/rest/v1/${table}`, parsedUrl)

  if (query) {
    requestUrl.search = query
  }

  return {
    requestUrl,
    headers: adminHeaders(cleanServiceRoleKey),
  }
}

export async function supabaseAdminRequest<T>(
  table: string,
  options: SupabaseAdminRequestOptions = {}
): Promise<T> {
  if (options.cache && options.method && options.method !== 'GET') {
    throw new Error('Only read requests can use the Supabase response cache')
  }
  const { requestUrl, headers } = getSupabaseRestUrl(table, options.query)

  let response: Response

  try {
    response = await fetch(requestUrl, {
      method: options.method ?? 'GET',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        ...(options.prefer ? { Prefer: options.prefer } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: options.cache ? 'force-cache' : 'no-store',
      ...(options.cache ? { next: options.cache } : {}),
      signal: AbortSignal.timeout(10_000),
    })
  } catch (error) {
    throw new Error(
      `Supabase is not reachable at ${requestUrl.hostname}. Check NEXT_PUBLIC_SUPABASE_URL, your internet/DNS connection, and whether the Supabase project ref is correct.`,
      { cause: error }
    )
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      console.error('Supabase admin request denied:', response.status, table)
    }
    const details = await response.text()
    throw new Error(`Supabase request failed (${response.status}): ${details}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
