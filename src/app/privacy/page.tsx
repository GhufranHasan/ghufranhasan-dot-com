import { NOTICE_VERSION } from '@/lib/consent'
import Link from 'next/link'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { contactEmail } from '@/data/enquiries'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Privacy & Data Handling',
  description:
    'How this website handles enquiry details, email delivery, website analytics and project briefs, and how to request record correction or deletion.',
  path: '/privacy',
})

const sections = [
  [
    'Cookie choices and withdrawal',
    'Necessary storage remembers your choice in the versioned gh_consent cookie for up to 180 days. Analytics and marketing are off before an explicit choice. Use Cookie settings in the footer to change or withdraw permission. Do Not Track and Global Privacy Control keep both optional categories off. Rejecting optional categories does not prevent an enquiry or project brief.',
  ],
  [
    'Privacy checks and choice records',
    'Before analytics can start, this site checks browser privacy signals and asks its own server about request headers. If the check fails, optional processing stays off. A signal overrides a saved grant. A choice or withdrawal can create a receipt with its time, notice version, control used, signal category and effective settings. Receipts contain no IP address, email, page URL or visitor ID and are scheduled for removal after 180 days. A logging failure does not cancel your choice.',
  ],
  [
    'Consented activity and recommendations',
    'With analytics permission, gh_visitor_signal stores a random visitor identifier, known public route visits, bounded interest scores and basic engagement in browser storage for up to 30 days. A session identifier lasts for the browser session. These signals can suggest a relevant service but do not select the form you see; they are not proof that you are a qualified buyer. Contact details and form answers are never added to this profile. With analytics permission, configured Google Analytics may load and set its own cookies; advertising features remain disabled.',
  ],
  [
    'Marketing attribution and submitted enquiries',
    'With both analytics and marketing permission, the profile may include recognised campaign codes, the referring hostname and a public landing path, never a full referrer URL or arbitrary query text. No advertising or retargeting pixels are installed. On a paid enquiry submission, a consented score summary and permitted attribution can accompany the owner notification. It is labelled as unverified browser context, not automated qualification. Revoking marketing removes this attribution from the local profile. Revoking analytics clears the optional local profile, session identifier and accessible analytics cookies and stops future tracking. It does not recall events already sent, saved applications, provider records or requests already in flight; contact the email below for deletion questions.',
  ],
  [
    'Enquiry information',
    'The free review collects your email, LinkedIn profile and optional website. Paid enquiries also collect your name, business context, selected service, goals, timeline, budget range and previous attempts. These details are used to assess and respond to your request. Please do not include passwords, payment-card details or confidential client information.',
  ],
  [
    'Storage and email',
    'Applications are stored in Supabase. Resend handles the owner notification and your transactional confirmation email. A saved application can still exist if notification delivery fails. Sending an enquiry does not automatically subscribe you to a newsletter.',
  ],
  [
    'Conversion Notes and DevHacks',
    'When you request Conversion Notes, Supabase stores your email, a hashed confirmation token and a pseudonymous request identifier for abuse prevention. Links expire after one hour. Pending records are eligible for hourly cleanup after 24 hours, even without a new signup. Resend sends the confirmation email. Only after you confirm do we record your subscription and add you to the Conversion Notes segment for the welcome email and twice-monthly issues. Use the unsubscribe link in those emails to stop delivery. DevHacks is separate: LinkedIn manages that subscription and this form never sends your address to LinkedIn.',
  ],
  [
    'Scheduling a call',
    'Calendly handles availability, booking details, reminders and its own cookie choices. Calendly loads only when you choose to open it or show available times. Booking a call does not subscribe you to either newsletter. A written review is available without a call.',
  ],
  [
    'Project briefs',
    'The five-prompt MVP brief keeps your answers in the current browser state. Copying it uses your clipboard; the email action opens your email app. The website does not save the brief answers as an application. Email is sent only when you send it from your email app.',
  ],
  [
    'Website analytics',
    'First-party analytics record page and section views, CTA clicks, downloads and successful form submissions. Browser storage is used for pseudonymous visitor and session identifiers. Google Analytics also runs when configured and may use its own identifiers and cookies. Analytics counts are not the application database. Names, email addresses and free-text answers should not be sent as analytics event fields.',
  ],
  [
    'Access and retention',
    'Record-management routes require owner authentication. Unconverted enquiries are reviewed for deletion after 90 days without meaningful contact. Active conversations, client work, pending mail and records that must be retained are reviewed separately. To protect these forms, short-lived counters use keyed references to your network address and email, with a one-hour window and hourly cleanup.',
  ],
  [
    'Contact and changes',
    'Email Ghufran Hasan from the address you used. Specify which enquiry or subscription you want to access, correct or delete. I verify your request, review any exceptions and check relevant mail, exports and providers separately. Backups may expire on a different schedule. A minimal case record is retained for 180 days after completion. This notice describes the current implementation; provider settings and data-processing arrangements should be reviewed when they change.',
  ],
]

export default function PrivacyPage() {
  return (
    <article className="pt-20">
      <header className="texture-grid neon-deep py-12">
        <div className="container-custom max-w-4xl">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Privacy', href: '/privacy' },
            ]}
          />
          <h1 className="text-4xl font-bebas text-white md:text-5xl">Privacy and data handling</h1>
          <p className="mt-4 leading-7 text-white/70">
            Updated <time dateTime={NOTICE_VERSION}>2 January 2027</time>. This notice covers the
            enquiry, email and analytics flows on this website.
          </p>
        </div>
      </header>
      <section className="neon-deep py-12">
        <div className="container-custom max-w-4xl divide-y divide-white/12">
          {sections.map(([title, text]) => (
            <section key={title} className="py-7">
              <h2 className="text-2xl font-bebas text-white">{title}</h2>
              <p className="mt-4 leading-8 text-white/75">{text}</p>
            </section>
          ))}
          <div className="py-7">
            <a
              href={`mailto:${contactEmail}?subject=Privacy%20request`}
              className="break-all text-orange-300 hover:underline"
            >
              Request access, correction or deletion: {contactEmail}
            </a>
            <Link href="/contact" className="mt-4 block min-h-11 text-orange-300 hover:underline">
              Contact options
            </Link>
          </div>
        </div>
      </section>
    </article>
  )
}
