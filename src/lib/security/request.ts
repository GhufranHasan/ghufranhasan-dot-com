import 'server-only'

import type { NextRequest } from 'next/server'

export function getClientIp(request: NextRequest) {
  if (process.env.VERCEL === '1')
    return request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'shared'
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown'

  return request.headers.get('x-real-ip') || 'unknown'
}

export function hasJsonContentType(request: NextRequest) {
  const contentType = request.headers.get('content-type')
  return contentType?.split(';')[0].trim().toLowerCase() === 'application/json'
}

export function isPayloadTooLarge(request: NextRequest, maxBytes: number) {
  const contentLength = request.headers.get('content-length')
  if (!contentLength) return false

  const parsedLength = Number(contentLength)
  return Number.isFinite(parsedLength) && parsedLength > maxBytes
}

export async function readJsonObject(
  request: NextRequest,
  maxBytes: number,
  mediaType = 'application/json',
): Promise<Record<string, unknown> | null> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== mediaType ||
      (request.headers.get('content-encoding') || 'identity') !== 'identity' ||
      isPayloadTooLarge(request, maxBytes)) return null

  const reader = request.body?.getReader()
  if (!reader) return null

  try {
    const decoder = new TextDecoder('utf-8', { fatal: true })
    let text = ''
    let size = 0

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }

    text += decoder.decode()
    const body: unknown = JSON.parse(text)
    // JSON.parse keeps only the last occurrence. Check decoded keys per object.
    const scopes: Set<string>[] = []
    for (const match of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
      const token = match[0]
      if (token === '{') scopes.push(new Set())
      else if (token === '}') scopes.pop()
      else if (token.endsWith(':')) {
        const key = JSON.parse(token.slice(0, -1))
        const keys = scopes.at(-1)!
        if (keys.has(key)) return null
        keys.add(key)
      }
    }
    return body !== null && typeof body === 'object' && !Array.isArray(body)
      ? body as Record<string, unknown>
      : null
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export function isSameOriginRequest(request: NextRequest) {
  const host = request.headers.get('host') || request.nextUrl.host
  const expectedOrigin = process.env.VERCEL_ENV === 'production'
    ? 'https://ghufranhasan.com' : `${request.nextUrl.protocol}//${host}`
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false
  const origin = request.headers.get('origin')

  if (origin) return origin === expectedOrigin

  const referer = request.headers.get('referer')
  if (referer) {
    try {
      return new URL(referer).origin === expectedOrigin
    } catch {
      return false
    }
  }

  return process.env.NODE_ENV !== 'production'
}
