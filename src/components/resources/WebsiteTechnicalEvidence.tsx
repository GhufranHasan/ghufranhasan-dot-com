import { CheckCircle2, ChevronDown, ExternalLink, Minus } from 'lucide-react'
import {
  cookieStatusLabels,
  headerCheckLabels,
  seoCheckLabels,
  technicalNotes,
  technicalReviews,
  type ReviewId,
} from '@/data/websiteTechnicalReview'

export default function WebsiteTechnicalEvidence({ reviewId }: { reviewId: ReviewId }) {
  const review = technicalReviews[reviewId]
  const checks = [
    {
      name: 'SEO basics',
      value: review.seoScore === null ? 'Not verified' : `${review.seoScore}/10`,
    },
    {
      name: 'Header coverage',
      value: review.headerScore === null ? 'Not verified' : `${review.headerScore}/10`,
    },
    { name: 'Cookie observation', value: cookieStatusLabels[review.cookieStatus] },
  ]
  return (
    <details className="group border-t border-orange-500/20" data-technical-review={reviewId}>
      <summary className="cursor-pointer list-none p-5 focus-visible:outline-2 focus-visible:outline-orange-400">
        <span className="flex items-center justify-between gap-3 text-sm font-semibold text-orange-300">
          SEO, security and cookie evidence
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
        </span>
        <span className="mt-4 grid grid-cols-3 gap-3">
          {checks.map((check) => (
            <span key={check.name} className="min-w-0">
              <span className="block text-xs leading-5 text-white/60">{check.name}</span>
              <span className="mt-1 block text-sm font-semibold leading-6 text-white">
                {check.value}
              </span>
            </span>
          ))}
        </span>
      </summary>
      <div className="border-t border-white/10 px-5 pb-5">
        <p className="mt-4 text-xs leading-6 text-white/60">
          Checked{' '}
          <time dateTime={review.checkedAt}>
            {review.checkedAt.slice(0, 16).replace('T', ' ')} UTC
          </time>
          .{' '}
          {review.scope === 'static-html'
            ? 'Public static HTML; interactive browser check blocked.'
            : review.scope === 'browser-blocked'
              ? 'Browser verification prevented a homepage review.'
              : 'Fresh desktop browser, before a choice.'}
        </p>
        <p className="mt-3 text-sm leading-7 text-white/75">{technicalNotes[reviewId]}</p>
        {review.trackerHosts.length > 0 && (
          <p className="mt-3 break-words text-xs leading-6 text-white/65">
            Attempted request hosts: {review.trackerHosts.join(', ')}. Requests were blocked for
            review; this is not evidence of successful data delivery.
          </p>
        )}
        {review.scope === 'browser-homepage' && (
          <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-white/55">Visible rejection control</dt>
              <dd className="mt-1 text-white/80">
                {review.rejectControlObserved
                  ? 'Observed and clickable'
                  : 'Not observed in this snapshot'}
              </dd>
            </div>
            <div>
              <dt className="text-white/55">Privacy notice link</dt>
              <dd className="mt-1 text-white/80">
                {review.privacyNoticeObserved ? 'Observed' : 'Not observed in inspected content'}
              </dd>
            </div>
          </dl>
        )}
        {review.cookieNames.length > 0 && (
          <p className="mt-3 break-all text-xs leading-6 text-white/65">
            Cookie names observed during the blocked-request review: {review.cookieNames.join(', ')}
            . Values and purposes were not collected or certified.
          </p>
        )}
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {[
            { label: 'SEO presence checklist', values: review.seoChecks, labels: seoCheckLabels },
            {
              label: 'Response-header checklist',
              values: review.securityChecks,
              labels: headerCheckLabels,
            },
          ].map((group) => (
            <div key={group.label}>
              <p className="text-sm font-semibold text-orange-200">{group.label}</p>
              {group.values ? (
                <ul className="mt-3 space-y-2">
                  {Object.entries(group.values).map(([key, value]) => (
                    <li
                      key={key}
                      className="flex items-start gap-2 text-xs leading-5 text-white/70"
                    >
                      {value ? (
                        <CheckCircle2
                          size={14}
                          className="mt-0.5 shrink-0 text-orange-300"
                          aria-hidden="true"
                        />
                      ) : (
                        <Minus
                          size={14}
                          className="mt-0.5 shrink-0 text-white/45"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {group.labels[key]}: {value ? 'observed' : 'not observed'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-6 text-white/60">
                  Not verified. The browser challenge is not scored as the website.
                </p>
              )}
            </div>
          ))}
        </div>
        <a
          href={review.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-orange-300 hover:underline"
        >
          Review source website
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </details>
  )
}
