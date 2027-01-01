import Link from 'next/link'
import BrandBackdrop from '@/components/visuals/BrandBackdrop'
import Confirm from './Confirm'

export const metadata = {
  title: 'Confirm Conversion Notes',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
}

export default function ConfirmationPage() {
  return (
    <div className="hero-editorial relative isolate grid min-h-svh place-items-center bg-background py-16 text-white">
      <BrandBackdrop />
      <div className="relative mx-auto max-w-2xl px-6 text-center">
        <Link href="/" className="inline-flex min-h-11 items-center font-bebas text-xl hover:text-orange-500">Ghufran Hasan</Link>
        <p className="mt-8 font-semibold text-orange-500">Conversion Notes</p>
        <Confirm />
      </div>
    </div>
  )
}
