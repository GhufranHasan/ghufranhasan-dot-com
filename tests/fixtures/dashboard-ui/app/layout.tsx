import '../../../../src/app/globals.css'
import ClientProviders from '../../../../src/app/providers'

export const metadata = { title: 'Isolated Dashboard UI Test', robots: { index: false, follow: false } }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><ClientProviders>{children}</ClientProviders></body></html>
}
