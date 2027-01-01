# Conversion Notes, DevHacks and Contact booking

The homepage section is at /#newsletters. The email list is independent of the LinkedIn newsletter, written reviews, project enquiries and calls. The website does not schedule or publish issues automatically.

## Activate Conversion Notes

1. Run [the migration](../supabase/migrations/20261230000000_conversion_notes.sql) once in the Supabase SQL Editor for the intended environment. It requires the existing newsletter_subscribers table. It adds a confirmation timestamp without enrolling old records. The three RPCs are service-role only. Pending requests are not part of dashboard totals. The one-hour link is single use. Requests older than 24 hours are removed on the next signup; for guaranteed cleanup, schedule the following hourly in Supabase Cron under a database owner:

   ```sql
   delete from gh_reader.pending where created_at < now() - interval '24 hours';
   ```

2. In Resend create a **Conversion Notes** segment. Use a verified sending domain, with click tracking off for confirmation mail so the URL fragment survives. The server key needs access to send emails, read/create contacts, manage segment membership and send events. A sending-only key is insufficient.
3. In Resend create and publish an automation triggered by the custom event **conversion_notes.confirmed**. Add **Skip Repeats** before the welcome step. Include Resend's managed unsubscribe link. A successful event request is not proof that a workflow is active or the message was delivered.
4. Set these server-side variables on the intended deployment, then restart development or rebuild and redeploy. Never send keys in chat.
   - NEWSLETTER_SEGMENT_ID: the UUID of the dedicated Conversion Notes segment, not an unrelated audience.
   - NEWSLETTER_FROM: verified bare sender address. Defaults to RESEND_FROM_EMAIL if that is a bare address.
   - NEWSLETTER_ORIGIN: exact public HTTPS origin without a path. Defaults to https://ghufranhasan.com in production and http://localhost:3000 in development. Set explicitly for previews.
   - Reuse NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and RESEND_API_KEY. Keep the service role and Resend key server-only.
5. On a local development server only, the ignored file `data/newsletter.local.json` can supply a non-secret `segment` ID and `from` address. Explicit newsletter environment variables take priority. Never put credentials in that file. Local signup uses real providers when configured; a confirmed address joins the selected segment. Open localhost confirmation links on the computer running the site.
6. Test with an inbox you control. Request a link, check that no new active record exists yet, open the link and explicitly confirm. Verify a single confirmed record, segment membership, one welcome delivery and a working unsubscribe. Check that reusing the link does not send another welcome. Use a separate staging segment for tests.

Use Resend Broadcasts to send to that segment only, with the managed unsubscribe control on every edition. Check suppression and delivery in Resend. The dashboard records confirmations; its local status changes and deletions do not edit Resend, and Resend unsubscribes do not sync back automatically. Do not use the dashboard as a standalone mailing list.

### Suggested welcome

Subject: Your first LinkedIn-to-website check

Thanks for joining Conversion Notes. Twice a month I’ll share one change you can try on your LinkedIn profile or website.

Read your LinkedIn headline alongside the first line of your website. Can a buyer tell that both describe the same service for the same person?

If your profile says you book meetings for cybersecurity firms and your homepage says you help companies grow, try naming those cybersecurity buyers on the homepage too.

Ghufran Hasan

## DevHacks

[DevHacks](https://www.linkedin.com/newsletters/7091880540613550080/) is managed by LinkedIn. Readers sign in and choose Subscribe there. Weekly is the series cadence, not a claim about recent activity. The recommended editorial plan is Wednesday for DevHacks and the first and third Tuesday of each month for Conversion Notes.

## Booking

The default /contact#book-a-call button opens the [30-minute event](https://calendly.com/ghufranhasan/1-1-consultation-call). Once [Calendly colour customization](https://calendly.com/help/how-to-customize-your-embed) is available, set CALENDLY_BRANDED_EMBED=true in staging and rebuild. The click-to-load frame uses the existing CSP and keeps Calendly cookie settings and a direct link available. Confirm the background, text, controls, timezone picker and availability on mobile and desktop before enabling it in production. Leave it off if Calendly shows default blue controls.

## Verification

Run `npm test` and `npm run test:e2e -- newsletter.spec.ts` in the verification copy. Server tests use isolated PostgreSQL and simulated provider responses. Browser tests intercept newsletter requests and Calendly frames and support both configured and unavailable states.
