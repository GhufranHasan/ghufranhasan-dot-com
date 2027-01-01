# Conversion intake rollout

The public entry point is `/free-audit`. It opens the free email review immediately, even for a returning visitor. A missing, empty, `free` or legacy `review` intent means free; `audit` and `sprint` mount only the corresponding paid form. Duplicate or unrecognised intents show links, not a guessed service. The legacy `dev` intent goes to `/contact#development`. A switch or reload may discard unsent details.

Public labels and destinations live in `src/config/cta.ts`. The free review and Starter Audit keep their original storage identifiers (`Free Funnel Review` and `Conversion Audit`) in the API and database. Do not rename these to match display copy.

## First-visit usability check

Run individually with five B2B agency founders who have not used the site. Use a fresh browser and staging with test submissions and email delivery intercepted. Provide a fictional profile and email. Start at the homepage for each task, use the participant's usual device, and give no hints about where to click.

1. You have a LinkedIn profile but no website. Ask for feedback without scheduling a call.
2. Find out how much the Starter Audit costs.
3. Explain what you would receive from the audit versus the Conversion Sprint.
4. Find a sample review and explain whether it reports a real client outcome.
5. Enter an email without the @ sign, attempt to send, then correct the address and retry.

Record one row per participant and task. Stop the timer on completion or abandonment. Note whether the participant recovered without help and whether valid fields were preserved. Ask for an ease rating after each task, from 1 (very difficult) to 7 (very easy).

| Participant ID | Device | Task | Result (unassisted / assisted / abandoned) | Seconds | Wrong turns | Error recovery | Ease 1–7 |
| --- | --- | --- | --- | ---: | --- | --- | ---: |
| | | | | | | | |

Report unassisted completions out of five per task, median time for successful attempts, common mistakes and ease ratings. Keep observations separate from benchmark scores and sales outcomes.

## Release order

1. Apply [20261228000000_free_review_intake.sql](../supabase/migrations/20261228000000_free_review_intake.sql) in staging after the existing audit migrations. The last prerequisite is the July 20 diagnostic-fields migration. Apply the same migration in production **before** releasing the new frontend/API. Do not use real client data in staging.
2. The migration retains the existing table, policies, primary key and grants. Existing rows have null delivery flags. The conditional check preserves previous required fields outside the new free-review path. Compact rows have no name or paid answers; an omitted website is SQL null. No backfill or separate subscribers table is involved.
3. Confirm a staging project has a working server-side Supabase connection and a verified Resend sender. The same configuration as the existing paid intake is used. Confirm the owner inbox and a controlled recipient are available. Do not put keys into browser code or commit environment files.
4. Test a profile-only request and a request with a website. Inspect the dashboard and both inboxes, including the exact destination page. The confirmation acknowledges receipt, not delivery of a completed review. The review itself is a personal reply.
5. Verify retry of an unchanged request returns a receipt for the original record. Verify a changed payload with the same key is refused. Test a storage failure, a mail failure and the authenticated retry action in staging. Verify the paid audit and sprint still require qualification, have the correct prices, and show the selected service after confirmation.
6. Check the four viewports on staging, then test keyboard navigation, zoom and a physical phone. Verify a clean browser sends no analytics traffic before a choice, including deployed tags. Test reject, accept, customize, reload, withdraw, blocked cookies, footer reopening and DNT/GPC.

## Delivery and recovery

`POST /api/reviews/free` accepts only intent, email, LinkedIn URL and optional website. The UUIDv4 idempotency key is inserted as the existing request ID. Conflicting inserts never update records. A replay verifies the saved payload; no second send is scheduled. No local or in-memory fallback can generate a successful receipt. A fresh request after leaving the page gets a new key.

The two pending flags are committed with the application. Next's `after` sends the owner notification and the confirmation independently via Resend. A flag clears only after the provider accepts that message; this is not an inbox-delivery guarantee. If mail fails or the process stops, open **Dashboard > Leads** and use **Retry pending email** on the saved lead. Retries are owner-initiated, not a scheduled background service. Check the Resend log before retrying an ambiguous delivery, especially after the provider's [idempotency window](https://resend.com/docs/dashboard/emails/idempotency-keys). A deleted record cannot be retried. Mail state does not change the lead's sales status.

If rolling back the app, keep the new database columns and condition in place. Existing compact rows lack paid qualification values; restoring the previous unconditional NOT NULL constraints would fail and could lose information.

## Privacy

The inline controls and footer use the original versioned consent cookie. Marketing requires analytics. Optional analytics and suggestions remain disabled until consent; a saved preference cannot select an intake. Only the paid notification can include optional consented context. Free enquiries are never newsletter subscriptions. The existing per-instance request limiter is not a global distributed quota.

## Verification record

Checks ran in a disposable source-only copy, using the existing lockfile and no real service configuration. No deployment, remote migration, real email, tracking or production form submission was performed. Run the staging checks above before release.

### Commands and results

- `npm ci --prefer-offline --no-audit --no-fund --ignore-scripts`: installed 376 packages in the isolated copy.
- `npm exec --offline -- tsc --noEmit`: exit 0, no diagnostics, including after the final browser-test edit.
- `npm run lint`: `eslint`, exit 0, no errors or warnings.
- `npm test`: exit 0. Includes validation, routing, request guards, persistence and retry handling, blocked cookie storage, mocked HTTP integrations and applying the SQL migration twice in PGlite with existing data.
- `npm run build`: `next build`, Next.js 16.5.3, exit 0. Build output included `✓ Compiled successfully in 5.2s`, `Finished TypeScript in 12.9s` and 41/41 pages. Expected fallback warning: `Public social settings unavailable; no credentials or records were exposed.`

```text
1..76
# tests 76
# suites 0
# pass 76
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 16526.918
```

### Browser checks

The 24 distinct targeted Playwright cases passed across runs, not in one uninterrupted pass. First run: 22 passed, 2 failed. A service transition exceeded a five-second assertion timeout and the malformed API tests exhausted the shared rate limit. Tests now distribute negative checks across endpoints without changing production limits. The next eight-case run passed seven, with another service transition timing out. The final test awaits the expected URL and heading at each transition while still checking that old answers are gone. Both targeted reruns passed (last-run status `passed`, `failedTests: []`).

```powershell
npm run test:e2e -- tests/e2e/conversion.spec.ts tests/e2e/consent-tracking.spec.ts tests/e2e/seo-audit.spec.ts tests/e2e/technical-seo.spec.ts tests/e2e/skool-community.spec.ts tests/e2e/release.spec.ts --grep "conversion.spec.ts|before a choice|essential-only persists|marketing can be revoked|GPC keeps|inline preferences fit.*390|form_start is once|explicit development|navigation exposes the real|paid CTAs preselect|profile-only paid|hero text and actions|structured data models|homepage and detailed pricing|public APIs reject|dashboard mutations require|accessibility: /free-audit|crawler files contain" --timeout=150000 --output=test-results/verification --reporter=list --trace=off
npm run test:e2e -- tests/e2e/conversion.spec.ts tests/e2e/release.spec.ts --grep "conversion.spec.ts|public APIs reject" --timeout=150000 --output=test-results/final --reporter=list --trace=off
npm run test:e2e -- tests/e2e/conversion.spec.ts tests/e2e/release.spec.ts --grep "sample, work|public APIs reject" --output=test-results/route-verification --reporter=list --trace=off
```

```text
360x800: hero 10/10, consent 15/15, submit top 535px; required 2+0
390x844: hero 10/10, consent 15/15, submit top 535px; required 2+0
430x932: hero 10/10, consent 15/15, submit top 515px; required 2+0
1440x900: hero 10/10, consent 15/15, submit top 467px; required 2+0
```

Each control was hit-tested at five points. Both hero links were reachable before consent. The inline privacy controls were scrolled into view as needed. Submit top is the free form's initial vertical position. Required counts are native required inputs plus additional ARIA-required controls. There was no horizontal overflow or mandatory service selection.

### Proof audit

The source-diff scan returned `New proof-claim or imagery matches: 0` (exit 0). This screens added copy and image elements, not the truth of claims. The illustrative sample and the personal site diagnosis were also checked for clear disclosures. No client results are implied.

```powershell
$pattern = '(?i)testimonial|endorsement|trusted by|client logos?|our clients say|what clients say|five.star|5.star|star rating|[0-9](?:[.,][0-9]+)?x (?:ROI|return|growth|more)|(?:increased|boosted|grew|revenue|uplift|more leads|more calls).{0,25}[0-9]+%|[0-9]+% (?:boost|uplift|increase|more|growth)|[0-9]+[+] (?:clients|customers|teams)|aggregateRating|reviewRating|<img|<Image'
$added = git -c core.safecrlf=false diff --unified=0 -- src | Where-Object { $_ -match '^\+[^+]' }
$new = git ls-files --others --exclude-standard -- src | ForEach-Object { Get-Content -LiteralPath $_ }
$hits = @($added + $new | Select-String -Pattern $pattern)
$hits
"New proof-claim or imagery matches: $($hits.Count)"
if ($hits.Count) {exit 1}
```

## File manifest

Repository-relative change list for this integration: M = modified, D = removed, ?? = added. The former modal was replaced by inline privacy controls.

```text
 M README.md
 M docs/consent-and-conversion-tracking.md
 M package.json
 M src/app/api/audit-requests/route.ts
 M src/app/api/dashboard/audit-requests/[id]/route.ts
 M src/app/contact/page.tsx
 M src/app/free-audit/page.tsx
 M src/app/page.tsx
 M src/app/pricing/page.tsx
 M src/app/privacy/page.tsx
 M src/app/proof/page.tsx
 M src/app/sitemap.ts
 M src/app/work/page.tsx
 M src/components/AdaptiveConversionPrompt.tsx
 M src/components/CookieBanner.tsx
 D src/components/CookiePreferencesModal.tsx
 M src/components/audit/AuditIntakeForm.tsx
 M src/components/dashboard/DashboardView.tsx
 M src/components/layout/AppShell.tsx
 M src/components/layout/Footer.tsx
 M src/components/layout/Navigation.tsx
 M src/components/layout/StickyCTA.tsx
 M src/components/sections/AuditExamples.tsx
 M src/components/sections/Contact.tsx
 M src/components/sections/Hero.tsx
 M src/components/sections/LeadMagnet.tsx
 M src/components/sections/OfferComparison.tsx
 M src/components/sections/Packages.tsx
 M src/data/enquiries.ts
 M src/data/faqs.ts
 M src/data/offers.ts
 M src/lib/consent.ts
 M src/lib/supabase/auditRequests.ts
 M src/lib/supabase/dashboard.ts
 M tests/e2e/comparison-study.spec.ts
 M tests/e2e/consent-tracking.spec.ts
 M tests/e2e/release.spec.ts
 M tests/e2e/seo-audit.spec.ts
 M tests/e2e/skool-community.spec.ts
 M tests/e2e/skool-logo.spec.ts
 M tests/e2e/technical-seo.spec.ts
 M tests/e2e/ui-polish.spec.ts
 M tests/seo-audit.test.mjs
?? docs/conversion-intake.md
?? src/app/api/reviews/free/route.ts
?? src/components/audit/FreeReviewForm.tsx
?? src/data/conversion.ts
?? src/lib/auditMail.ts
?? src/lib/freeReview.ts
?? src/lib/security/enquiry.ts
?? src/lib/supabase/freeReviews.ts
?? supabase/migrations/20261228000000_free_review_intake.sql
?? tests/e2e/conversion.spec.ts
?? tests/free-review.test.mjs
```
