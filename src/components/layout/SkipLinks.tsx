import { CTA } from '@/config/cta'

const shortcut = 'sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-lg focus:bg-orange-500 focus:px-5 focus:py-3 focus:font-semibold focus:text-background focus:ring-2 focus:ring-white'

export default function SkipLinks() {
  return (
    <>
      <a href="#main-content" className={shortcut}>Skip to main content</a>
      {/* Native fragment navigation moves keyboard focus as well as scrolling. */}
      <a href={`${CTA.freeReview.href}#free-review-heading`} className={shortcut}>
        Skip to free review
      </a>
    </>
  )
}
