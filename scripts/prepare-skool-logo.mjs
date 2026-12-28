import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const source = 'https://www.skool.com/about'
const response = await fetch(source, { signal: AbortSignal.timeout(20_000) })
if (!response.ok) throw new Error(`Skool logo source returned ${response.status}`)
const html = await response.text()
const logo = (html.match(/<svg\b[\s\S]*?<\/svg>/gi) || [])
  .find((svg) => svg.includes('viewBox="0 0 2783 905"'))

if (!logo || (logo.match(/<path\b/g) || []).length !== 5
  || /<(?:script|foreignObject|image|use)\b|\bon\w+\s*=|(?:href|url)\s*[=(]/i.test(logo)
  || Buffer.byteLength(logo) > 10_000) {
  throw new Error('The official logo markup changed. Review the source before replacing the asset.')
}

const directory = new URL('../public/images/brands/', import.meta.url)
await mkdir(directory, { recursive: true })
await writeFile(new URL('skool-logo.svg', directory), logo)
await writeFile(new URL('README.md', directory), [
  '# Skool Wordmark', '',
  `Source: ${source}`, '',
  'The SVG is the unmodified, five-path wordmark served by Skool on its public',
  'About page. It is used only to identify the community platform, not to claim',
  'a partnership or endorsement. Original proportions and colours are preserved.', '',
  `SHA-256: ${createHash('sha256').update(logo).digest('hex')}`, '',
  'Refresh with `node scripts/prepare-skool-logo.mjs`, then visually review the',
  'asset and run the Skool logo browser tests. No script or third-party embed is included.', '',
].join('\n'))
console.log(JSON.stringify({ source, bytes: Buffer.byteLength(logo), output: 'public/images/brands/skool-logo.svg' }))
