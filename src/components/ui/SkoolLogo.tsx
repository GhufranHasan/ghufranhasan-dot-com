import Image from 'next/image'
import { cn } from '@/lib/utils'

export default function SkoolLogo({ compact = false, decorative = false, className }: {
  compact?: boolean
  decorative?: boolean
  className?: string
}) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-md bg-orange-500/10', compact ? 'h-6 w-14 px-1.5 py-1' : 'h-10 w-24 px-3 py-2', className)} aria-hidden={decorative || undefined}>
      <Image src="/images/brands/skool-logo.svg" alt={decorative ? '' : 'Skool'}
        width={2783} height={905} unoptimized
        className="h-auto w-full object-contain brightness-0 invert-[99.6%]" />
    </span>
  )
}
