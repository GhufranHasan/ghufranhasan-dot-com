export function analyticsHref(href: string | null): string | null {
  if (!href) return null
  try {
    const url = new URL(href, 'https://ghufranhasan.com')
    if (url.protocol === 'mailto:' || url.protocol === 'tel:') return url.protocol
    if (!['http:', 'https:'].includes(url.protocol)) return null
    url.search = ''
    url.hash = ''
    return url.origin === 'https://ghufranhasan.com' ? url.pathname : url.href
  } catch {
    return null
  }
}
