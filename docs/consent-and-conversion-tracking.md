# Consent and Conversion Tracking

Implemented on `version-sixteen`, 27 December 2026. No new runtime dependency,
database migration, secret or external CRM connection is required. Existing offers,
Skool content, SEO routes, canonicals, JSON-LD, robots rules, sitemap and llms.txt
are preserved. No deployment is performed by this change.

## Consent

- `gh_consent`: first-party, versioned, necessary preference cookie, 180-day maximum,
  `Path=/`, `SameSite=Lax`, `Secure` in production. It contains only category choices,
  schema version and update time, not a visitor identity or contact details.
- Increment `CONSENT_VERSION` in `src/lib/consent.ts` when a material policy change
  requires a fresh choice. Unknown, malformed, expired and future-dated choices
  grant no optional permission.
- Analytics and marketing default off. Accept All and Essential Only have equal
  prominence. Customize Preferences supports independent category choices.
- Marketing alone does not activate analytics. Attribution requires both categories.
- Do Not Track (`1`) and Global Privacy Control disable both optional categories.
  The browser checks its signals; the endpoint separately checks DNT/Sec-GPC headers.
- Cookie settings in the footer reopens a native, keyboard-accessible dialog.
  Withdrawal is broadcast to other open tabs, with focus/visibility checks as well.
- The banner is fixed-position, not inserted into page flow. It does not reserve
  or remove document space. Main headings are server rendered and are not hidden.
- Consent/adaptive overlays hide while the mobile navigation is open so links remain
  reachable on short viewports. Analytics fetches and the Google loader suppress
  referrer headers; full URLs and contact query text are not forwarded in those headers.
- On withdrawal, local signal and visitor/session keys are removed, accessible
  analytics cookies are expired, Google measurement is disabled, queued commands
  are cleared, and event listeners stop. Existing owner authentication is untouched.
- A request already in flight cannot be recalled. Withdrawal does not delete
  historical server events, saved applications or operational emails. Existing
  dashboard deletion tools and the privacy contact remain available for those.

## Activity Profile

`gh_visitor_signal` is localStorage, not an additional cookie. It has a 30-day
absolute lifetime and a random UUID unrelated to names, emails or device traits.
The session UUID uses sessionStorage. Pre-consent history is not backfilled.

The profile contains only known public route paths, capped visit counts, five
interest scores, basic engagement counters and booleans, timestamps, and an optional
last enquiry preference. It never stores form answers, checklist answers, the
checklist score, email addresses, full referrer URLs or arbitrary query parameters.

Only analytics permission activates the profile, first-party events and configured
Google Analytics. No GA script or cookieless measurement ping is requested before
consent. Advertising storage, Google signals and advertising personalization stay
disabled even when marketing permission is granted; no retargeting pixels are installed.

The provider waits for the real browser consent snapshot before cleanup. The empty
server/hydration snapshot is not treated as a rejection, preserving consented route
history across full page navigation without creating an SSR mismatch.

### Attribution

With both categories enabled, the profile may store:

- `utm_source`: linkedin, google, bing, facebook, instagram, skool, newsletter,
  substack, medium, x, youtube, threads, tiktok or direct.
- `utm_medium`: organic, social, email, referral, cpc, paid_social or community.
- `utm_campaign`: profile, featured, website, newsletter, community, launch, sprint,
  audit or development; optionally followed by a numeric edition, e.g. `audit-2026`.
- A validated hostname and allowlisted public landing path, not a full URL.

Unknown/free-text campaign values are dropped deliberately. Never put contact
details in UTM parameters. Granting marketing later captures only the then-current
permitted context, not a reconstructed browsing history. Revocation removes local
attribution while analytics may remain enabled.

## Weights and Rules

Scores are capped at 100. Route weights apply to at most five visits per route;
page/click counters cap at 500, scroll depth at 100, and the route list at 24 paths.
Scroll persistence occurs only on new 25% milestones, using requestAnimationFrame.

| Signal | Development | LinkedIn Funnel | Audit | Sprint | Community |
| --- | ---: | ---: | ---: | ---: | ---: |
| Development page | 4 | 0 | 0 | 0 | 0 |
| Work index | 2 | 0 | 0 | 0 | 0 |
| LinkedIn service | 0 | 4 | 1 | 0 | 0 |
| Sprint page | 0 | 4 | 0 | 5 | 0 |
| Pricing | 0 | 2 | 3 | 3 | 0 |
| Personal proof study | 1 | 2 | 0 | 0 | 0 |
| Process | 0 | 2 | 0 | 0 | 0 |
| Profile guide | 0 | 2 | 0 | 0 | 0 |
| Website guide | 0 | 2 | 1 | 0 | 0 |
| CTA guide | 0 | 2 | 2 | 0 | 0 |
| Comparison study | 0 | 1 | 0 | 0 | 3 |
| Checklist page | 0 | 1 | 2 | 0 | 0 |
| Resources/blog hub | 0 | 0 | 0 | 0 | 1 |
| Project-brief CTA | 6 | 0 | 0 | 0 | 0 |
| Paid-audit CTA | 0 | 0 | 5 | 0 | 0 |
| Sprint CTA | 0 | 0 | 0 | 6 | 0 |
| Skool CTA | 0 | 0 | 0 | 0 | 5 |
| First checklist completion | 0 | 0 | 6 | 2 | 0 |

Rules are evaluated in this order:

1. Suppress suggestions if a form has started or an application has been saved.
2. Development: score at least 6, at least the funnel score, and repeat development/
   work visits or a pricing visit. Recommend the existing Next.js brief mailto and
   development page. Software never inherits conversion-sprint pricing.
3. Sprint: score at least 10, or at least 5 with pricing viewed. Recommend
   `/free-audit?intent=sprint` and show the from-$1,200 scope.
4. Audit: score at least 6 or checklist completion. Recommend
   `/free-audit?intent=audit#request-audit`, explicitly $300.
5. Curious reader: one of the three retained guides or LinkedIn service explored,
   without form start. Recommend the free review and checklist.
6. Community: score at least 3. Suggest the checklist and existing Skool link.
7. Otherwise no adaptive prompt. No generic urgency or invented scarcity is added.

Prompts are dismissible, do not replace page headlines, and do not appear on intake,
confirmation, contact or privacy pages. The existing sticky review action is not
shown alongside them. No different pricing is applied to different visitors.

## Enquiry Selection

Priority: manual choice, then an explicit allowlisted URL intent, then consented
last CTA/interest recommendation, then the existing free-review default. Focusing
or editing the intake locks its current selection against later signal changes.
Unknown/array query values cannot select an arbitrary service.

- `?intent=audit`: existing $300 application.
- `?intent=sprint`: existing sprint application.
- `?intent=review`: explicitly choose the free review.
- `?intent=dev`: separate five-prompt project brief/email path, without LinkedIn
  requirements or the conversion application endpoint. The brief is lazy-loaded.

The canonical stays `/free-audit`. Existing three-offer JSON-LD is unchanged; the
conversion services remain visible as selectable options. Selecting development
does not invent a fourth fixed-price conversion package.

## Events and Lead Context

The existing `/api/site-events` sink is reused; no parallel event database or new
beacon endpoint is needed. It checks consent and same-origin JSON requests, bounds
the payload, allowlists public paths/metadata/names and rate-limits writes. No IP or
raw user-agent is added to analytics records. The in-memory IP rate bucket is a
best-effort security control, not a distributed anti-abuse guarantee.

| Event name | Existing database category | Meaning |
| --- | --- | --- |
| service_view | page_view | One consented service-related page view |
| page_view | page_view | Other known public page view |
| section_view | section_view | Consented visible section |
| cta_click | cta_click | A meaningful link/submit action; not completed delivery |
| form_start | system | First interaction with a marked form in that document |
| checklist_completed | system | All ten answers entered; answers themselves omitted |
| download | download | Download/print action requested, not proof a PDF was saved |
| generate_lead | form_submission | Application save confirmed with an ID, or existing successful newsletter signup |

`qualified_lead` is deliberately not inferred from interest scores or exposed as a
forgeable client event. A trustworthy CRM/owner qualification event requires actual
qualification and a retained consent basis. That external integration is deferred,
not falsely represented as functioning automation.

A honeypot-style 201 response without a saved application ID does not emit
`generate_lead`; the existing anti-spam response behaviour is preserved.

`src/lib/lead-scoring.ts` is the server-side integration point, called only during
explicit application submission after a successful database save. It rechecks
consent, sanitizes/clamps the supplied score summary and strips attribution without
marketing permission. The owner notification includes the summary as **unverified
browser context**, not an assessed lead value. The application database schema and
existing rows are unchanged. No webhook is sent to an unconfigured destination.

Future CRM integration can use this normalized object after the confirmed save.
Authenticate and configure that integration separately, set retention/deletion
rules, and never treat client-supplied interest scores as an authorization,
payment, lead qualification or price signal.

## Files

Created:
`src/lib/consent.ts`, `activity-tracker.ts`, `conversion-engine.ts`,
`tracking-events.ts`, `lead-scoring.ts`; `src/components/ActivityTrackerProvider.tsx`,
`CookieBanner.tsx`, `CookiePreferencesModal.tsx`, `AdaptiveConversionPrompt.tsx`;
`tests/consent-tracking.test.mjs`, `tests/e2e/consent-tracking.spec.ts`; this document.

Updated:
`src/lib/siteEventClient.ts`; `src/components/analytics/GoogleAnalytics.tsx`,
`SiteAnalyticsTracker.tsx`; `src/components/layout/AppShell.tsx`, `Footer.tsx`,
`StickyCTA.tsx`; `src/components/audit/AuditIntakeForm.tsx`;
`src/components/resources/LinkedinWebsiteFunnelChecklist.tsx`, `MvpBrief.tsx`;
`src/components/sections/Newsletter.tsx`; `src/app/free-audit/page.tsx`,
`src/app/api/site-events/route.ts`, `src/app/api/audit-requests/route.ts`;
`src/app/privacy/page.tsx`, `src/app/globals.css` (overlay visibility only);
`tests/seo-audit.test.mjs`, `package.json`, `README.md`.

## Verification

- Unit/server suite: 61/61 passed, including consent expiry/version checks,
  DNT/GPC, bounded signals, attribution filtering, intent rules, event sanitization,
  server-side consent enforcement and the existing auth/database regressions.
- Main browser regression pass: 26/26 passed, covering consent/revocation, persistent
  profiles, all four preference-dialog widths, explicit/adaptive enquiry intents,
  application event correctness, owner dashboard protections, community content,
  SSR hero text, route metadata, true 404 responses and the existing entity graph.
- Final targeted safeguards: 5/5 passed, checking analytics request referrers,
  development-intent persistence, 360px dialog access, saved-application conversion
  counting, the short mobile menu, and honeypot receipt exclusion. This pass used
  the final production build, after the broader 26-check regression pass.
- `node node_modules/next/dist/bin/next typegen`: passed.
- `node node_modules/typescript/bin/tsc --noEmit`: passed.
- `npm run lint`: passed, no warnings or errors.
- `npm run build`: passed with Next.js 16.5.3, TypeScript and all 40 generated
  entries. Network access was used only for existing read-only public settings.
- `npm test`: final repeat passed 61/61 tests, including existing auth and database
  regressions. Database fixtures run in isolation, not against production records.
- `git diff --check`: passed. The branch remains `version-sixteen`; no env-file,
  robots rule, migration, sitemap, llms.txt or JSON-LD changes were introduced by
  this consent implementation. The CSS change is limited to seven overlay lines.
- Browser QA intercepts tracking/Google calls and application saves. It does not
  create production leads or send notification emails.

Browser commands (temporary production preview at `http://127.0.0.1:3002`):

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:3002'
npm run test:e2e -- tests/e2e/consent-tracking.spec.ts tests/e2e/dashboard-security.spec.ts tests/e2e/technical-seo.spec.ts tests/e2e/skool-community.spec.ts --grep 'consent-tracking|dashboard-security|hero text|each public route|unknown paths|structured data models|homepage and detailed pricing|all eight home FAQs' --trace=off --output=test-results/consent-final --reporter=list
npm run test:e2e -- tests/e2e/consent-tracking.spec.ts --grep 'analytics-only|form_start|honeypot-style|short mobile|accessible at 360px' --trace=off --output=test-results/consent-safeguards --reporter=list
```

The first command's 26-case run preceded the two additional safeguard cases;
its output and screenshots are retained in `test-results/consent-final`. The second
command verifies those additions and the affected paths against the final build.
The temporary preview is stopped after verification; the existing localhost
development server is not replaced.

## Owner Review

- Deploy and check consent flows on the HTTPS production hostname. Existing GA
  measurement IDs are reused; no new env values are needed.
- Use Google Tag Assistant/DebugView to check the real configured property after
  consent. Audit Enhanced Measurement and any future tags so new integrations do
  not bypass this consent gate or collect contact fields/query text.
- Dashboard visit totals will cover consenting visitors, not every visitor.
  Do not estimate or fabricate the missing visitors.
- Review the privacy notice, retention periods, international/provider processing
  and consent evidence requirements with appropriate advice. This custom
  implementation is not a legal compliance certification or a certified CMP.
- Choices follow a basic, blocked-until-consent model rather than pre-consent
  cookieless pings: [Google consent guidance](https://developers.google.com/tag-platform/security/concepts/consent-mode).
  Rejection/withdrawal design follows the accessibility principle described in
  [CNIL's cookie guidance](https://www.cnil.fr/en/dark-patterns-cookie-banners-cnil-issues-formal-notice-website-publishers).
