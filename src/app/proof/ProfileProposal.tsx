'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CTA } from '@/config/cta'

const steps = [
  {
    title: 'Banner',
    before: '“Request Free Audit” and “DM AUDIT” compete with the promise of booked conversations.',
    proposed: 'Turn LinkedIn visits into enquiries. Free review in Featured.',
    why: 'Name one outcome and one place to start. Check the Featured link before publishing.',
  },
  {
    title: 'Headline',
    before: 'Helping B2B Agencies Turn Attention Into Enquiries | LinkedIn → Website Client Machine',
    proposed: 'I build websites that turn LinkedIn visits into qualified enquiries for B2B agency founders.',
    why: 'Make the buyer, the work and the intended outcome visible in one sentence.',
  },
  {
    title: 'About',
    before: 'The profile explains why visits stall and how I connect a profile to a website.',
    proposed: 'Getting profile visits but few enquiries? Send me your LinkedIn profile and, if you have one, your website. I’ll email one point of friction and one fix. No call required.',
    why: 'Explain exactly what a visitor sends and gets back, including the profile-only option.',
  },
  {
    title: 'Featured',
    before: 'A free audit and a ten-point checklist sit side by side.',
    proposed: 'First: Get my free review. Second: Check my own funnel with the ten-point checklist.',
    why: 'Keep the self-service option but give the personal review priority.',
  },
  {
    title: 'Website',
    before: 'A portfolio of skills and projects left the next decision to the visitor.',
    proposed: 'The published page leads with qualified enquiries, a free review and a sample. A deeper Starter Audit is $300.',
    why: 'Keep the name and deliverable identical on both sides of the click.',
  },
  {
    title: 'Enquiry',
    before: 'The banner pointed people to a direct message rather than a dedicated intake.',
    proposed: 'LinkedIn Featured → website → email and profile link → one practical fix by email.',
    why: 'Offer a short path with no call, newsletter signup or paid commitment required.',
  },
]

export default function ProfileProposal() {
  const [proposed, setProposed] = useState(true)
  const [active, setActive] = useState(0)
  const step = steps[active]
  return (
    <section className="mt-12 border-t border-white/15 pt-10" aria-labelledby="profile-proposal">
      <h3 id="profile-proposal" className="font-bebas text-3xl text-white">From “free audit” to a free review</h3>
      <p className="mt-3 max-w-3xl leading-7 text-white/75">
        My own profile, not a client campaign. The banner below is a text reconstruction, not a
        LinkedIn export. The proposed profile edits are unpublished. The website is already live.
      </p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Banner wording">
        {['Before', 'Proposed'].map((label, i) => (
          <button key={label} type="button" aria-pressed={proposed === Boolean(i)}
            onClick={() => setProposed(Boolean(i))}
            className="min-h-12 rounded-lg border border-white/25 px-5 font-semibold text-white hover:border-orange-500 aria-pressed:border-orange-500 aria-pressed:bg-orange-500 aria-pressed:text-background">
            {label}
          </button>
        ))}
      </div>
      <div className="texture-grid neon-deep mt-4 flex min-h-64 flex-col justify-center gap-3 rounded-lg border border-white/15 p-6 sm:px-12 lg:min-h-72" aria-live="polite">
        <span className="text-sm font-semibold text-orange-300">
          {proposed ? 'Proposed banner / B2B agency founders' : 'Historical banner / text only'}
        </span>
        <strong className="max-w-3xl text-3xl leading-tight text-white md:text-5xl">
          {proposed ? 'Turn LinkedIn visits into enquiries' : 'Turn LinkedIn Profile Visits Into Booked Conversations'}
        </strong>
        <span className="text-lg font-medium text-orange-500">{proposed ? 'Free review in Featured' : 'Request Free Audit · DM “AUDIT”'}</span>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_3fr]">
        <div role="group" aria-label="Journey annotations" className="grid grid-cols-2 content-start gap-2">
          {steps.map(({ title }, i) => (
            <button type="button" key={title} aria-pressed={active === i} onClick={() => setActive(i)}
              className="min-h-12 rounded-lg border border-white/20 p-2 text-left text-sm font-medium text-white hover:border-orange-500 aria-pressed:border-orange-500 aria-pressed:bg-background">
              <span className="mr-2 text-orange-500">0{i + 1}</span>{title}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true" className="leading-7">
          <h4 className="text-lg font-semibold text-orange-300">{step.title} / {proposed ? active === 4 ? 'Published' : 'Proposed' : 'Before'}</h4>
          <p className="mt-2 text-lg text-white">{proposed ? step.proposed : step.before}</p>
          <p className="mt-3 text-white/75">{step.why}</p>
        </div>
      </div>
      <details className="mt-6 border-y border-white/15">
        <summary className="cursor-pointer py-4 font-medium text-white">Read the full comparison</summary>
        {steps.map(item => (
          <div className="max-w-3xl pb-6 leading-7 text-white/75" key={item.title}>
            <h4 className="font-semibold text-white">{item.title}</h4>
            <p>Before: {item.before}</p>
            <p>{item.title === 'Website' ? 'Published' : 'Proposed'}: {item.proposed}</p>
            <p>{item.why}</p>
          </div>
        ))}
      </details>
      <Link href={CTA.freeReview.href} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 font-semibold text-background hover:bg-orange-300">
        {CTA.freeReview.label} <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </section>
  )
}
