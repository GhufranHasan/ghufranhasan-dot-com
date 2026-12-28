# Website Comparison Update - 27 December 2026

The comparison now contains ten examples and sixteen criteria: thirteen historical
conversion criteria, technical SEO basics, response-header coverage and observed
cookie/consent behaviour. The original nine conversion scores remain explicitly
dated 14 July 2026. New technical observations are not blended into those editorial
scores or presented as a revalidated conversion ranking.

## Armish Modest

`https://armishmodest.com/` is an abaya store, not a LinkedIn service business. It is
included as an ecommerce reference with product/sizing/delivery lessons, without
an invented B2B conversion score. A normal public HTML request returned the store;
the isolated browser received a verification challenge. Its static SEO/header
checks are reported separately and its interactive cookie/checkout behaviour is
unverified. No challenge was solved or bypassed and no purchase/form was submitted.

## New Evidence

| Website | SEO presence /10 | Header coverage /10 | Cookie observation |
| --- | ---: | ---: | --- |
| Link Up by Jasmin | 10 | 6 | Census/conversion requests before choice |
| Mentoria Digitals | 9 | 5 | Clarity/Framer requests before choice |
| Ghufran Hasan, live deployment | 10 | 10 | Site-event/Google loader requests before choice |
| Webrahim | Not verified | Not verified | Browser verification blocked review |
| Literally Academy | 6 | 5 | Multiple measurement requests before choice |
| Nikolett Jaksa | 9 | 5 | Loaders before choice; reject control clickable |
| Hristo Butchvarov | 7 | 4 | No known request observed in this short visit |
| Lead With Muneeba | Not verified | Not verified | Browser verification blocked review |
| Nehal Anees | 5 | 7 | Google impression/logging requests; purpose unverified |
| Armish Modest | 5 | 2 | Static response only; browser behaviour unverified |

Every evidence disclosure includes its UTC timestamp, source link, scope and
check-by-check outcomes. Cookie names may be listed; values were never collected.
Requests listed as attempted were blocked, not proven delivered or processed.
The live Ghufran snapshot does not receive credit for newer, undeployed local
consent work. Recheck after deployment before changing that observation.

## Method and Limits

- A fresh Chrome context per site, 1440 x 900 viewport, reduced motion, no account.
- Approximately four seconds after DOM content load; regional/delayed variants
  and all-page behaviour are outside this snapshot.
- Known tracker requests, non-GET/HEAD/OPTIONS writes and media were blocked.
  Rejection was clicked only where an explicit matching control was visible.
- Public homepage HTML/headers plus robots.txt and sitemap.xml were read. No
  vulnerability scans, authentication attempts, purchases or contact forms.
- SEO presence uses ten named checks, one point each. One H1 is a consistency
  heuristic, not a claim that Google forbids multiple H1 elements. Discovery is
  checked at the documented public root paths, not every possible sitemap URL.
- Header coverage is HTTPS 2, positive HSTS 2, CSP source directives 2, restrictive
  framing 1, nosniff 1, referrer policy 1 and permissions policy 1. It does not test
  policy bypasses, TLS algorithms, database rules, authentication or backend safety.
- A 10/10 presence result is not an SEO ranking forecast or security certificate.
  Missing headers are not proof of an exploitable vulnerability.
- Cookies receive observation labels, not invented legal compliance grades.
  Loader attempts do not establish downstream consent-state handling. Unknown
  cookie purposes and blocked browser sessions remain unknown, not zero or a pass.
- Original editorial conversion marks, including the author's self-assessment,
  were preserved rather than silently rescored using unrelated technical metrics.

## Implementation

- `src/data/linkedinWebsiteExamples.ts`: tenth example, typed review references,
  sixteen criteria and separate study-update/conversion-baseline dates.
- `src/data/websiteTechnicalReviews.json`: generated, privacy-safe evidence snapshot.
- `src/data/websiteTechnicalReview.ts`: definitions, labels, scope and reviewed notes.
- `src/components/resources/WebsiteTechnicalEvidence.tsx`: native keyboard-accessible
  disclosures; no new client JavaScript or third-party requests for visitors.
- `src/app/linkedin-website-examples/page.tsx`: count/title/Article metadata, dated
  methodology, evidence disclosures and readable single-DOM responsive comparison.
- `src/data/resourceGuides.ts`: collection description no longer says nine total sites.
- The sitemap uses the study's new meaningful update date through its existing
  import. Other guide editions and crawler rules are unchanged.
- `scripts/review-public-examples.mjs` and `scripts/summarize-example-review.mjs`:
  reproducible public-read audit helpers, not runtime website endpoints.
- `tests/comparison-study.test.mjs`, `tests/e2e/comparison-study.spec.ts`,
  existing SEO tests and the package test command cover the new contract.

The screenshot review also found that the existing decorative `.glass-card`
pseudo-element was interfering with table-row layout. Rows now use plain table
styling; mobile and tablet use the same content as stacked cards. Desktop retains
the comparison table. No duplicate desktop/mobile content was added.

## Refresh Procedure

```powershell
node scripts/review-public-examples.mjs
curl.exe --silent --show-error --dump-header test-results/public-example-review/armish-static-headers.txt --output test-results/public-example-review/armish-static.html https://armishmodest.com/
node scripts/summarize-example-review.mjs
```

Inspect the generated snapshot and raw artefacts in the ignored
`test-results/public-example-review` folder. Review the notes, page date and any
claims manually before publishing a refresh; the scripts do not verify business
results or write editorial conversion grades. Do not bypass verification challenges
to obtain a score. No evidence fetch runs on a visitor request.

## Verification

- Unit/server suite: 66/66 passed, including five new comparison checks and existing
  consent, form, authentication, database and social-setting regressions.
- Type generation and explicit TypeScript check: passed.
- `npm run build`: passed with Next.js 16.5.3, TypeScript and all 40 generated entries.
- `npm run lint`: passed with no errors or warnings.
- Final browser pass: 9/9 passed. Checks cover the ten-example contract, metadata,
  Article date, structured sitemap parsing, native keyboard disclosures, honest
  unavailable states, five viewport widths (360/390/412/820/1440), table/cell bounds,
  accessibility and the two existing resource-collection thumbnail/link workflows.
- Desktop/tablet/mobile screenshots were inspected. Decorative table-row effects
  were removed after visual review found shifted/clipped columns; the final table
  stays inside its container without those empty oversized rows.
- `git diff --check`: passed. No new client runtime dependency was added.

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:3002'
npm run test:e2e -- tests/e2e/comparison-study.spec.ts tests/e2e/resource-pages.spec.ts --grep 'comparison-study|all collection cards' --trace=off --output=test-results/comparison-final --reporter=list
```

The initial test used a whitespace-sensitive sitemap regex. It was replaced with
an XML parser; the final sitemap assertion passes. The temporary production test
server is stopped after verification and the existing development server is retained.

No production deployment, database migration, secret change or modification of
third-party websites was performed. Header/cookie observations must be rechecked
when sites, deployments or review conditions change.
