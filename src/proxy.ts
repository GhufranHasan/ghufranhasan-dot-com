import { randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  const pilot = request.nextUrl.pathname === '/free-audit'
  if (pilot && (process.env.CSP_NONCE_PILOT !== 'report-only' ||
      process.env.VERCEL_ENV === 'production' || request.method !== 'GET' ||
      request.headers.has('rsc') || request.headers.has('next-router-prefetch'))) {
    return NextResponse.next()
  }
  const nonce = randomBytes(24).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    pilot ? `style-src 'self' 'nonce-${nonce}'` : "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${pilot ? ' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com' : ''}${isDev ? ' ws: wss:' : ''}`,
    ...(pilot ? ["script-src-attr 'none'", "style-src-attr 'none'", 'report-uri /api/csp-reports'] : []),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(!isDev ? ['upgrade-insecure-requests'] : []),
  ].join('; ')
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', policy)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set(pilot ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy', policy)
  if (pilot) response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = { matcher: ['/dashboard/:path*', '/free-audit'] }
