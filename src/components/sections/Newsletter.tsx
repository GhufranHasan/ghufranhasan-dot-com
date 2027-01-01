import { ArrowUpRight, Linkedin, Mail } from 'lucide-react'
import { newsletterConfigured } from '@/lib/newsletter/server'
import SignupForm from '@/components/newsletter/SignupForm'

export default function Newsletter() {
  return (
    <section id="newsletters" aria-labelledby="newsletter-title" className="neon-purple scroll-mt-24 py-14 md:py-20">
      <div id="newsletter" className="container-custom scroll-mt-28">
        <div className="flex items-center justify-between gap-8">
          <div>
            <p className="mb-3 text-sm font-semibold text-orange-500">Newsletters by Ghufran Hasan</p>
            <h2 id="newsletter-title" className="font-bebas text-3xl leading-tight text-balance text-white md:text-4xl xl:text-5xl">
              What would you like to <em className="text-orange-500">read?</em>
            </h2>
          </div>
          <svg className="hidden h-auto w-1/4 max-w-64 text-orange-500 md:block" viewBox="0 0 292 102" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M4 64C66 38 104 94 137 75C164 60 129 36 117 54C99 82 172 100 221 45" strokeDasharray="4 6" strokeLinecap="round" strokeWidth="1.6" />
            <g strokeLinejoin="round" strokeWidth="2">
              <path d="M199 34L282 7L249 81L232 52L199 34Z" fill="currentColor" fillOpacity=".08" />
              <path d="M282 7L232 52M219 45L282 7M219 45L222 68L232 52M222 68L236 60" />
            </g>
          </svg>
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-2 lg:gap-16">
          <article className="flex min-w-0 flex-col border-t border-orange-500/70 pt-6">
            <p className="flex flex-wrap items-center gap-3 text-sm font-semibold text-white">
              <Mail className="text-orange-500" size={21} aria-hidden="true" /> Email
              <span className="border-l border-white/30 pl-3 font-normal text-white/75">Twice a month</span>
            </p>
            <h3 className="mt-4 font-bebas text-3xl text-white">Conversion Notes</h3>
            <p className="mt-3 mb-6 max-w-lg leading-7 text-white/80">
              One before-and-after example and a change you can try on your LinkedIn profile or website to help prospects take the next step.
            </p>
            <div className="mt-auto">
              {newsletterConfigured() ? <SignupForm /> : (
                <p role="status" className="border-l-2 border-orange-500 py-2 pl-4 text-white/80">
                  Email signup is temporarily unavailable. Please try again later.
                </p>
              )}
            </div>
          </article>
          <article className="flex min-w-0 flex-col border-t border-white/25 pt-6">
            <p className="flex flex-wrap items-center gap-3 text-sm font-semibold text-white">
              <Linkedin className="text-orange-500" size={21} aria-hidden="true" /> LinkedIn
              <span className="border-l border-white/30 pl-3 font-normal text-white/75">Weekly series</span>
            </p>
            <h3 className="mt-4 font-bebas text-3xl text-white">DevHacks</h3>
            <p className="mt-3 mb-6 max-w-lg leading-7 text-white/80">
              Learn JavaScript through working examples and see how AI is changing the way developers build software.
            </p>
            <div className="mt-auto">
              <a href="https://www.linkedin.com/newsletters/7091880540613550080/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-orange-500/80 px-4 py-3 text-center font-semibold text-white hover:border-orange-500 hover:bg-orange-500/10 motion-safe:transition-colors lg:w-auto">
                Open DevHacks on LinkedIn <ArrowUpRight size={18} className="shrink-0" aria-hidden="true" />
              </a>
              <p className="mt-3 text-sm leading-6 text-white/75">Sign in and choose Subscribe. Email signup is separate.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
