'use client'

import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck } from 'lucide-react'
import {
  averageClientValues,
  budgetsForIntent,
  businessTypes,
  currentLeadSources,
  desiredOutcomes,
  desiredWebsiteActions,
  improvementTimelines,
  mainProblems,
  trafficSnapshots,
} from '@/data/auditOptions'
import BrandedSelect from '@/components/ui/BrandedSelect'
import { trackSiteEvent } from '@/lib/siteEventClient'
import { enquiryOptions, type EnquiryIntent } from '@/data/enquiries'
import { consentedLeadContext } from '@/lib/activity-tracker'

const inputClasses =
  'mt-2 w-full rounded-lg border border-orange-500/20 bg-purple-950/55 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/35 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/10'

const fieldVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
}

export default function AuditIntakeForm({ intent }: { intent: Exclude<EnquiryIntent, 'review'> }) {
  const router = useRouter()
  const attempt = useRef({ value: '', key: '' })
  const selectedOffer = enquiryOptions.find((option) => option.value === intent)!
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return
    setError('')
    setIsSubmitting(true)

    const form = event.currentTarget
    const formData = new FormData(form)
    const requiredSelections = [
      formData.get('businessType'),
      formData.get('averageClientValue'),
      formData.get('currentLeadSource'),
      formData.get('trafficSnapshot'),
      formData.get('desiredWebsiteAction'),
      formData.get('mainProblem'),
      formData.get('desiredOutcome'),
      formData.get('timeline'),
      formData.get('implementationBudget'),
    ]

    if (requiredSelections.some((value) => !value)) {
      setError('Please choose an option for each dropdown field.')
      setIsSubmitting(false)
      return
    }

    try {
      const payload = {
        name: formData.get('name'),
        email: formData.get('email'),
        linkedinUrl: formData.get('linkedinUrl'),
        websiteUrl: formData.get('websiteUrl'),
        agencyService: formData.get('agencyService'),
        businessType: formData.get('businessType'),
        averageClientValue: formData.get('averageClientValue'),
        currentLeadSource: formData.get('currentLeadSource'),
        trafficSnapshot: formData.get('trafficSnapshot'),
        desiredWebsiteAction: formData.get('desiredWebsiteAction'),
        mainProblem: formData.get('mainProblem'),
        desiredOutcome: formData.get('desiredOutcome'),
        timeline: formData.get('timeline'),
        implementationBudget: formData.get('implementationBudget'),
        engagementIntent: selectedOffer.storageLabel,
        whatTried: formData.get('whatTried'),
        company: formData.get('company'),
      }
      const value = JSON.stringify(payload)
      if (attempt.current.value !== value) attempt.current = { value, key: crypto.randomUUID() }
      const response = await fetch('/api/audit-requests', {
        method: 'POST', mode: 'same-origin', redirect: 'error',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.key },
        body: JSON.stringify({ ...payload, signals: consentedLeadContext() }),
      })

      const result = await response.json()

      if (!response.ok || typeof result.id !== 'string' || !result.id.trim()) {
        setError(result.error || 'Your application could not be saved. Please try again.')
        return
      }

      trackSiteEvent({
        eventType: 'form_submission',
        eventName: 'generate_lead',
        sectionId: 'request-audit',
        metadata: {
          form: 'audit_request',
          intent,
        },
      })
      router.push(`/thank-you?intent=${intent}`)
    } catch (submissionError) {
      console.error('Audit form submission error:', submissionError)
      setError('Your application could not be saved. Please try again in a moment.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.form
      method="post"
      action="/api/audit-requests"
      data-form-kind="audit_request"
      onSubmit={handleSubmit}
      initial={false}
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: { opacity: 0, y: 22 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: 'easeOut', staggerChildren: 0.06 },
        },
      }}
      className="glass-card border-orange-500/30 p-5 shadow-glow md:p-7"
    >
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <motion.label variants={fieldVariants} className="text-sm font-semibold text-white">
          Full Name
          <input
            className={inputClasses}
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            maxLength={100}
            required
          />
        </motion.label>

        <motion.label variants={fieldVariants} className="text-sm font-semibold text-white">
          Email Address
          <input
            className={inputClasses}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Where should I send the response?"
            maxLength={254}
            required
          />
        </motion.label>

        <motion.label
          variants={fieldVariants}
          className="text-sm font-semibold text-white sm:col-span-2"
        >
          LinkedIn Profile URL
          <input
            className={inputClasses}
            type="url"
            name="linkedinUrl"
            inputMode="url"
            autoComplete="url"
            placeholder="https://linkedin.com/in/..."
            maxLength={512}
            required
          />
        </motion.label>

        <motion.div
          variants={fieldVariants}
          className="text-sm font-semibold text-white sm:col-span-2"
        >
          <label htmlFor="audit-website">Website URL</label>
          <input
            id="audit-website"
            aria-describedby="audit-website-help"
            className={inputClasses}
            type="url"
            name="websiteUrl"
            inputMode="url"
            placeholder="https://yourwebsite.com"
            maxLength={2048}
          />
          <p id="audit-website-help" className="mt-2 text-xs font-normal leading-6 text-white/65">
            Optional. Leave blank if you want profile-only help or your website is not ready.
          </p>
        </motion.div>

        <motion.label
          variants={fieldVariants}
          className="text-sm font-semibold text-white sm:col-span-2"
        >
          Core service
          <input
            className={inputClasses}
            type="text"
            name="agencyService"
            placeholder="Example: B2B content agency, brand strategy consulting, leadership coaching"
            maxLength={180}
            required
          />
        </motion.label>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            label="What best describes your business?"
            name="businessType"
            options={businessTypes}
            placeholder="Select one"
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            label="Average client value"
            name="averageClientValue"
            options={averageClientValues}
            placeholder="Select a range"
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            label="Current main lead source"
            name="currentLeadSource"
            options={currentLeadSources}
            placeholder="Select one"
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            label="Traffic or profile-view signal"
            name="trafficSnapshot"
            options={trafficSnapshots}
            placeholder="Select the closest signal"
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            label="Desired website action"
            name="desiredWebsiteAction"
            options={desiredWebsiteActions}
            placeholder="Select the main action"
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            label="How soon do you want to improve this?"
            name="timeline"
            options={improvementTimelines}
            placeholder="Select a timeline"
          />
        </motion.div>

        <motion.div variants={fieldVariants} className="sm:col-span-2">
          <BrandedSelect
            label="Which statement best describes your situation?"
            name="mainProblem"
            options={mainProblems}
            placeholder="Select the closest match"
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            label="What do you want more of?"
            name="desiredOutcome"
            options={desiredOutcomes}
            placeholder="Select your main outcome"
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <BrandedSelect
            key={intent}
            label="Budget for the requested work"
            name="implementationBudget"
            options={budgetsForIntent(intent)}
            placeholder="Select one"
          />
        </motion.div>

        <motion.label
          variants={fieldVariants}
          className="text-sm font-semibold text-white sm:col-span-2"
        >
          What have you already tried?
          <textarea
            className={`${inputClasses} min-h-28 resize-y`}
            name="whatTried"
            placeholder="Example: rewrote the hero, changed the CTA, added Calendly, posted more on LinkedIn..."
            maxLength={700}
            required
          />
        </motion.label>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.button
        type="submit"
        disabled={isSubmitting}
        whileHover={isSubmitting ? undefined : { y: -2 }}
        whileTap={isSubmitting ? undefined : { scale: 0.98 }}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-orange-500 to-orange-600 px-6 py-4 font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glow-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Saving your application...
          </>
        ) : (
          <>
            {selectedOffer.button}
            <ArrowRight size={18} />
          </>
        )}
      </motion.button>

      <motion.div
        variants={fieldVariants}
        className="mt-5 flex flex-col gap-2 border-t border-orange-500/15 pt-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between"
      >
        <span className="inline-flex items-center gap-2">
          <ShieldCheck size={14} className="text-orange-400" />
          Used to assess your request and reply by email.
        </span>
        <span className="inline-flex items-center gap-2">
          <CheckCircle2 size={14} className="text-orange-400" />
          No generic advice. No pressure.
        </span>
      </motion.div>
      <p className="mt-4 text-xs leading-6 text-white/65">
        Your application is stored in Supabase and email is handled through Resend. This request
        does not subscribe you to a newsletter.{' '}
        <Link href="/privacy" className="text-orange-300 underline underline-offset-4">
          Privacy and data handling
        </Link>
        .
      </p>
    </motion.form>
  )
}
