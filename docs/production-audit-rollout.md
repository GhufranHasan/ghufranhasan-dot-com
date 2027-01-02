# Production audit rollout | 2 January 2027

Owner: Ghufran Hasan. No production change is made by running the isolated tests. No HSTS submission or LinkedIn publication is part of this release.

## Release order

1. In a **staging** Supabase project confirm the free review and Conversion Notes migrations are present. Enable [Supabase Cron](https://supabase.com/docs/guides/cron) and run [20270102000000_privacy_and_intake.sql](../supabase/migrations/20270102000000_privacy_and_intake.sql) once as the database owner. The migration changes the intake constraint, not the values in existing leads. It needs the gh_reader.pending table. If Cron was absent when applied, schedule it after enabling the extension:
   ```sql
   select cron.schedule('gh-privacy-expiry','17 * * * *','select gh_privacy.cleanup()');
   ```
2. Verify the job (including its last successful execution) before publishing the notice. It expires unleased pending signups after 24 hours, rate windows after one hour, and receipts and completed cases after 180 days. It does **not** delete enquiries or subscribers.
   ```sql
   select j.jobname,j.active,r.status,r.end_time
     from cron.job j left join cron.job_run_details r using(jobid)
     where j.jobname='gh-privacy-expiry' order by r.end_time desc limit 3;
   select count(*) from gh_privacy.review_due;
   ```
3. Deploy a preview pointing at staging. Enable `CSP_NONCE_PILOT=report-only` on Preview only. The [Next.js nonce guidance](https://nextjs.org/docs/app/guides/content-security-policy) applies to dynamic HTML. This pilot covers direct /free-audit documents, not static pages, RSC payloads or a client transition that retains the preceding document's policy. The dashboard keeps its separate policy. Only an allowlisted directive is logged. Test direct and client navigation, all intents, consent, form errors, booking and styles. Investigate violations before expanding the route set. Remove the switch to turn off reporting. Never promote automatically.
4. Use synthetic applications and controlled inboxes only in staging. Verify one stored record and each intended message in Resend, including a partial failure. Server throttles: 3 attempts/min per worker plus 10 valid requests/10 min per network address and 2/hour per email across workers. A retry with the same key confirms the same saved values. Inspect pending messages in Leads and check Resend before retrying, especially after the provider's idempotency window. An optional consented context is not saved in the lead or recreated on a manual retry. An accepted API response is not evidence of inbox delivery.
5. Test a real newsletter confirmation, suppression and unsubscribe with a test recipient. Monitor signup expiry and receipt failures. Run the same migration and Cron checks on production **before** deploying the app; a missing shared limiter causes enquiries to fail closed. Roll back the app first on a failed release. Leave the additive schema and queued mail intact.
6. Keep existing HSTS. Before considering enrollment, verify every current and planned subdomain, delegated DNS, certificate renewal, redirects and incident ownership. A preload directive alone does not show enrollment. [Read-only status](https://hstspreload.org/api/v2/status?domain=ghufranhasan.com).

## Data controls

- The notice version is archived with the release in src/app/privacy/page.tsx. Change NOTICE_VERSION with notice changes and increment CONSENT_VERSION if new purposes need renewed permission. Consent receipts use independent random IDs; they are not linked to a lead or visitor. Do not add request bodies or identifiers to logs. Review hosting and provider access-log retention separately.
- The no-store same-origin check is required before optional activity. Pass Sec-GPC and DNT through any CDN. Use [Google consent sequencing](https://developers.google.com/tag-platform/security/guides/consent) in basic mode. Verify tag settings and actual ingestion only with a test property. No ad storage or ad data permission is granted.
- Review expired leads weekly as owner. Record external replies and holds in gh_privacy.lead_controls. The read-only query below excludes open mail, calls booked, conversions, holds and activity in the last 90 days. Confirm the real last reply before approving an expiry.
  ```sql
  select id,last_activity from gh_privacy.review_due order by last_activity;
  ```
- For a requester, verify ownership via the original channel, note scope, deadlines, applicable exceptions and third parties. Do not solicit more identity data than necessary. Work with the specific UUID. Use an owner-only parameterized session, not a public API or client app. Create one case per lead; use an independently confirmed deadline. For a verified request use reason 'request', for a reviewed expiry use 'expiry'. Requests may cover newer records: set holds for any exception before approval.
  ```sql
  insert into gh_privacy.cases(lead_id, reason, due_at) values ($1,$2,$3) returning id;
  select a.id, greatest(a.created_at,a.updated_at,c.last_contact) as last_activity, c.on_hold
    from public.audit_requests a left join gh_privacy.lead_controls c on c.lead_id=a.id where a.id=$1;
  ```
- Separately verify the selected case, scope, last activity and any pending sends. Pause retries, save the minimal restore guard (lead UUID and removal date in restricted storage outside the database backup), then mark verified_at. To approve **one irreversible removal**, bind the case UUID and exact timestamp reviewed above. A false result means stop and review, never bulk retry.
  ```sql
  update gh_privacy.cases set verified_at=now() where id=$1 and removed_at is null;
  select gh_privacy.remove_lead($1,$2);
  ```
- A database removal is not a provider deletion. Review transactional mail, recipient copies, Resend contact/segment and suppression status, inbox, Calendly, exports, pending signups and subscribers according to the verified scope. A lead-only request must not silently remove a separate subscription. Stop sending first and preserve necessary suppression. Keep only restricted action references. Retry unresolved provider tasks, update the requester and set the four case checks and completed_at only after confirmation. Before restoring backups, quarantine outbound jobs, reconcile the external guard against restored UUIDs, rerun approved erasures, verify and only then resume processing. Dispose of guards once affected backups expire. The ordinary dashboard Delete action is not this workflow.

## Verification and monitoring

Run npm test, a production build and the production-audit, conversion and proof Playwright suites in an isolated copy. Use a dummy tag ID and intercept all vendor requests. The test suite exercises header-only, browser-only and combined signals, denied storage, resolver failure, stale notice, withdrawal with a failed receipt, image selection, semantics, keyboard operation and responsive widths. The device captures are generated by scripts/capture-proof.mjs from the public site in fresh contexts with non-GETs blocked. Review the captures before moving them from test-results/proof-captures. Do not describe the proposed LinkedIn copy as published.

For the next 60 days prioritize failures, verified accessibility issues and real conversion evidence over redesigns. Review aggregate 429/5xx counts, pending delivery, receipt failures, cleanup job health and CSP directives weekly. Check 12 public routes, redirects and a real 404 on TLS; confirm no new pre-consent vendors. Verify actual mobile Safari, Android, screen readers, 200% zoom, LinkedIn browser, and published banner overlap separately. Track field p75 LCP, INP and CLS only when enough consented traffic exists. Do not score untested field or vendor checks as passed.
