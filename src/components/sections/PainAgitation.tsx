'use client'

import { motion } from 'framer-motion'
import SectionBadge from '@/components/ui/SectionBadge'
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  FileQuestion,
  Flame,
  Link2Off,
  MessageSquareX,
  Route,
  Sparkles,
} from 'lucide-react'

const pains = [
  {
    title: 'Traffic problem',
    text: 'The wrong people are seeing the content or reaching the profile.',
    recommendation: 'Fix distribution and targeting first.',
    icon: MessageSquareX,
  },
  {
    title: 'Offer problem',
    text: 'Visitors understand the message but do not value or need the offer.',
    recommendation: 'Validate the offer before redesigning the page.',
    icon: FileQuestion,
  },
  {
    title: 'Sales problem',
    text: 'Qualified people enquire, but calls, proposals, or follow-up do not convert.',
    recommendation: 'Improve the sales process first.',
    icon: CircleDashed,
  },
  {
    title: 'Handoff problem',
    text: 'LinkedIn creates relevant interest, but the website changes the message, weakens trust, or adds CTA friction.',
    recommendation: 'This is where the sprint fits.',
    icon: Link2Off,
  },
]

const journeySteps = [
  {
    title: 'LinkedIn post',
    text: 'Creates relevant curiosity.',
    risk: 'Wrong audience or vague topic.',
  },
  {
    title: 'LinkedIn profile',
    text: 'Confirms the promise.',
    risk: 'Broad headline or weak Featured path.',
  },
  {
    title: 'Website',
    text: 'Continues the same message.',
    risk: 'Hero sounds different from the profile.',
  },
  {
    title: 'Proof',
    text: 'Reduces perceived risk.',
    risk: 'Proof appears too late or feels unrelated.',
  },
  {
    title: 'CTA',
    text: 'Matches buyer readiness.',
    risk: 'Too many actions compete.',
  },
  {
    title: 'Application',
    text: 'Captures useful context.',
    risk: 'The form asks too little or too much.',
  },
]

const fixes = [
  'Identify the real constraint before prescribing a build',
  'Keep the same promise across LinkedIn, website, proof, and CTA',
  'Track sample-audit views, CTA clicks, form starts, and applications',
]

export default function PainAgitation() {
  return (
    <section id="problem" className="scroll-mt-20 texture-dots neon-purple relative overflow-hidden border-b border-white/[0.06] py-20 md:py-28">
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-orange-500/60 to-transparent" />
      <div className="container-custom relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <SectionBadge icon={Flame} emphasis="strong" className="mb-5">
            Diagnostic first
          </SectionBadge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bebas mb-5">
            A website is not always the problem.
          </h2>
          <p className="text-white/70">
            Weak enquiries can come from several constraints. The first job is to identify which one is actually limiting the journey.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-[0.82fr_1.18fr] gap-8 max-w-6xl mx-auto items-start">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="self-start overflow-hidden rounded-2xl border border-orange-500/25 bg-purple-950/55 p-5 shadow-glow backdrop-blur-md transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-orange-500/40 hover:shadow-glow-hover motion-reduce:hover:translate-y-0 md:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-orange-500/15 pb-5">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-orange-300">
                  What may actually be broken
                </p>
                <h3 className="mt-2 text-2xl font-bebas text-white">
                  The right fix depends on the constraint.
                </h3>
              </div>
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400 ring-1 ring-orange-500/25 sm:flex">
                <Flame size={21} />
              </div>
            </div>

            <div className="space-y-3">
            {pains.map((pain, index) => (
              <motion.div
                key={pain.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="group grid grid-cols-[auto_1fr] gap-4 rounded-xl border border-white/10 bg-white/[0.035] p-4 transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-orange-500/40 hover:bg-orange-500/[0.07] motion-reduce:hover:translate-y-0"
              >
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 ring-1 ring-orange-500/20 transition-all group-hover:bg-orange-500/15">
                  <pain.icon size={21} className="text-orange-400" />
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-purple-950 text-[10px] font-bold text-orange-300 ring-1 ring-orange-500/30">
                    {index + 1}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white">{pain.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/68">{pain.text}</p>
                  <p className="mt-3 rounded-lg border border-orange-500/15 bg-orange-500/8 px-3 py-2 text-xs font-semibold text-orange-200">
                    Recommendation: {pain.recommendation}
                  </p>
                </div>
              </motion.div>
            ))}

            <div className="mt-5 rounded-xl border border-orange-500/20 bg-orange-500/10 p-4">
              <p className="text-sm font-semibold text-white">
                The difference:
              </p>
              <p className="mt-1 text-sm leading-relaxed text-white/72">
                I do not sell a redesign as the default answer. I look for the point where the buyer journey stops making sense.
              </p>
            </div>
          </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-2xl border border-orange-500/25 bg-background-card p-6 shadow-glow backdrop-blur-xl transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-orange-500/40 hover:shadow-glow-hover motion-reduce:hover:translate-y-0 md:p-8"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-orange-400/70 to-transparent" />
            <div className="relative z-10">
              <div className="mb-7 flex items-start justify-between gap-5">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-orange-400">
                    <Route size={17} />
                    Buyer journey
                  </div>
                  <h3 className="text-3xl font-bebas">One path, one possible failure at each stage</h3>
                </div>
                <div className="hidden rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-300 sm:block">
                  profile to application
                </div>
              </div>

              <div className="space-y-3">
                {journeySteps.map((step, index) => {
                  return (
                    <div key={step.title}>
                      <div className="grid grid-cols-[auto_1fr] gap-4 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4 transition-colors duration-300 hover:border-orange-500/35 hover:bg-orange-500/[0.08]">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10">
                          <CheckCircle2 size={20} className="text-orange-400" />
                        </div>
                        <div>
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-white">{step.title}</h4>
                            <span className="rounded-full bg-orange-500/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-200">
                              failure to check
                            </span>
                          </div>
                          <p className="text-sm text-white/68">{step.text}</p>
                          <p className="mt-2 text-xs leading-relaxed text-white/58">
                            Possible risk: {step.risk}
                          </p>
                        </div>
                      </div>
                      {index < journeySteps.length - 1 && (
                        <div className="flex justify-center py-1.5">
                          <ArrowDown size={18} className="text-orange-400/70" />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-7 rounded-xl border border-orange-500/25 bg-orange-500/10 p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-400">
                  <Sparkles size={16} />
                  What fixes it
                </div>
                <div className="grid gap-3">
                  {fixes.map((fix) => (
                    <div key={fix} className="flex items-start gap-3 text-sm text-white/75">
                      <ArrowRight size={16} className="mt-0.5 shrink-0 text-orange-500" />
                      <span>{fix}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="mx-auto mt-10 max-w-4xl rounded-xl border border-orange-500/25 bg-purple-950/45 p-5 text-center backdrop-blur-md"
        >
          <p className="text-sm text-white/72 md:text-base">
            The fix is not a louder website. It is a tighter path: <span className="font-semibold text-white">attention</span>
            <ArrowRight size={15} className="mx-2 inline text-orange-500" />
            <span className="font-semibold text-white">trust</span>
            <ArrowRight size={15} className="mx-2 inline text-orange-500" />
            <span className="font-semibold text-white">one clear action.</span>
          </p>
        </motion.div>
      </div>
    </section>
  )
}
