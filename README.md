# GULF NET website

## Development

Install dependencies with `npm install`, start the site with `npm run dev`, and create a production build with `npm run build`. Use `npm run preview` to preview the build and `npx tsc --noEmit` to check types.

Vite uses port `8443` by default; set `PORT` to change it. `FIGMA_DEV_SERVER_HOST` controls the development server host, and `FIGMA_PUBLIC_URL` sets the build's public base path when needed.

## Analytics

Google Tag Manager container `GTM-TSHRT3CT` loads only after the visitor allows analytics. Visitors can change their choice through the footer; declining after accepting reloads the page to unload the container. Consent is stored in the browser. Review the consent wording and policy for the jurisdictions served before launch.

Configure and publish a GA4 Google tag with the GA4 measurement ID in that container; the container ID is not a measurement ID. Configure custom event triggers and GA4 event tags for `generate_lead`, `click_phone`, `click_email`, `click_whatsapp`, `view_service`, and `contact_form_start`. The site sends only event names, never form fields or contact details. `generate_lead` is sent only after the enquiry endpoint confirms acceptance. Configure GA4 key events as appropriate.

Configure and verify page views for the hash-based service and solution routes in GA4 or Tag Manager, avoiding duplicate page views if both are configured. Section anchor changes should not be counted as separate pages. Ensure tags respect Google consent updates, and do not add tags that collect data without consent. Configure GA4 and GTM to avoid collecting personal information, including from URLs, automatic form collection, and other enhanced measurement settings. Validate the published configuration with Tag Assistant and GA4 DebugView.

## Server-side GA4 reporting

The server-only reporting service provides overview, traffic, acquisition, campaigns, top pages, geography, devices and conversion reports. Configure `GA4_PROPERTY_ID` (the numeric property ID, not the GTM or measurement ID), `GA4_CLIENT_EMAIL` and `GA4_PRIVATE_KEY` in `.env.local` and Vercel. For a single-line private key, use escaped `\n` sequences. Never commit or expose the private key to the browser. Enable the Google Analytics Data API in Google Cloud and give the service account at least Viewer access to the GA4 property.

Reports accept inclusive ISO dates, at most 366 days, ending no later than the current UTC date. They return aggregated rows, total row count, truncation, sampling, thresholding, other-row data-loss and property time-zone indicators. Results are limited to 1,000 rows and cached for five minutes per server process; concurrent identical requests share one call. Google quota exhaustion triggers a one-minute per-process cooldown; this is not a shared cache. Report services must only be called after server-side administrator authorization.

The protected endpoints are `GET /api/admin/analytics/{overview,traffic,sources,campaigns,pages,landing-pages,geography,devices,conversions}`. Each requires exactly one `startDate` and one `endDate` query parameter in `YYYY-MM-DD` format. A successful response contains `dateRange` and `report`; errors contain `error.code` and `error.message`. `sources` reports acquisition channels and `pages` reports top pages. Expired, revoked or missing sessions return 401, inactive or unauthorized administrators return 403, invalid parameters return 400, and rate limits return 429 with `Retry-After`. Requests are limited to 60 per administrator per minute across server instances. Apply the Supabase migrations before using the endpoints.

`GET /api/admin/analytics/realtime` requires the same authorization and rate limit, accepts no date parameters, and returns `report.activeUsers` for the last 30 minutes. The real-time result is cached for 30 seconds per server process.

Responses are private and non-cacheable by browsers or shared proxies. The API strips page-path queries and fragments and applies best-effort redaction to recognizable email addresses and telephone numbers; `report.redactionsApplied` indicates modified dimension values. This is not a substitute for preventing personal information from entering GA4.

The protected dashboard provides an overview (metric cards with percentage change against the immediately preceding period of equal length, a daily traffic chart, channel, landing-page, device and lead-conversion panels) and detail pages for traffic, acquisition, campaigns, pages, geography, devices and conversions. A separate real-time card refreshes every minute while the overview is visible; it is not affected by the date filter. Standard reports default to the last 30 completed UTC days, with 7, 30 and 90-day shortcuts and a custom inclusive date range; GA4 interprets these dates in the property's reporting time zone. An overview load makes seven report requests, within the 60-per-minute limit. Standard reporting may take 24–48 hours to process. Reports display notices when GA4 indicates incomplete or redacted data. Reports provides a monthly report (any of the last 12 completed months) or any custom range, with the same previous-period comparison, and exports the nine aggregated reports as CSV (formula-safe, UTF-8) or PDF (the browser's print dialog with a print stylesheet; choose "Save as PDF"). Exports contain only aggregated rows already returned by the protected API. A reports load makes nine report requests. Settings is a read-only page showing the signed-in administrator's profile, their last 10 authentication events from the audit log (action and time only), whether GA4 reporting is configured (never the values), the tracked events and the reporting defaults. Administrators are still managed in Supabase; scheduled delivery is not implemented.

GA4 must receive correctly configured virtual page locations to distinguish the site's hash-based service pages in page reports. Avoid sending personal information in URLs or event parameters. Test the live reports and metric compatibility after configuring the property; mocked tests do not establish Google account access or data accuracy.

## Supabase configuration

The Supabase migrations create the administrator allowlist, audit log, session registry and shared login rate limits. The existing public website and contact submissions are not migrated to Supabase.

## Administrator authentication

Set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and a random `AUTH_SECRET` of at least 32 characters in `.env.local` and Vercel. Set `AUTH_URL` in Vercel to the site's canonical HTTPS origin, for example `https://www.gulf-net.com`, with no path. Local Vite defaults to `http://localhost:8443` or its configured port; set `AUTH_URL` if a different local origin is required. Restart the dev server and redeploy after changing variables. Never commit secrets, prefix them with `VITE_`, or use the service-role key in client-side code.

Before enabling administrator access, disable **Allow new users to sign up** and anonymous sign-ins in Supabase Auth, and keep email confirmation enabled. Create each administrator as a confirmed Supabase Auth user through the Supabase dashboard, then add the same lowercase email to `public.analytics_admins` using the SQL editor. There is no public admin registration. Use the dashboard's account-recovery tools for password resets; when resetting a password or removing an administrator, delete that administrator's rows in `analytics_admin_sessions` to revoke existing sessions. Set `is_active` to `false` to deny access immediately.

Visit `/admin/login` to sign in and `/admin/analytics` for the protected dashboard. Auth.js uses HTTP-only cookies, secure over HTTPS, and an eight-hour maximum server-side session. Login attempts are limited per account and IP across instances; successful login, logout, denied and failed attempts are audited. Vercel's trusted `x-vercel-forwarded-for` header supplies the client IP; other production hosting must provide equivalent trusted IP handling rather than trusting a client-supplied header. Future protected endpoints must call the server-side `requireAdmin` check for every request. On local Vite, the admin endpoints run alongside the contact handler; `npm run preview` is static only.

## Deployment and enquiries

Deploy the project to Vercel using the Vite framework preset, with `npm run build` and `dist` as the output directory. Vercel also deploys `api/contact.ts` as a serverless function; deploying only `dist` to a static host does not provide the contact endpoint. The Vercel configuration includes the function's TypeScript dependencies, and the project selects Node.js 24 to run them. Service URLs use hash-based client-side routing, so they do not need server-side route rewrites. Because those URLs share one HTML document, search engines and social previews may not see individual service metadata; use server-rendered or pre-rendered routes before relying on page-specific SEO.

The contact form sends enquiries through Resend from `info@send.gulf-net.com` to `info@gulf-net.com`, with the visitor's email as Reply-To. After the enquiry is accepted, it sends the visitor a confirmation containing their enquiry and a brief company profile. If the confirmation fails, the form reports that separately and does not ask the visitor to submit their enquiry again. Configure `RESEND_API_KEY` as a server-side environment variable in Vercel for each deployment environment, and verify `send.gulf-net.com` in the Resend account associated with that key. Never prefix the key with `VITE_` or put it in client-side code. Redeploy after changing environment variables. Acceptance by Resend does not guarantee final delivery; check Resend's delivery logs for failures.

The Vite development server exposes the same contact handler locally using `RESEND_API_KEY` from `.env.local`; restart it after changing the key. Submitting the form in development sends a real email. `npm run preview` serves only the static build and does not run the endpoint; use `vercel dev` or a Vercel preview deployment to test the deployed function. The existing `CONTACT_EMAIL` variable is not needed; the recipient is fixed in the function. Before public launch, configure Vercel Firewall rate limiting or a comparable server-side anti-abuse control on `POST /api/contact`, and review the privacy policy and retention practices for Resend and the recipient mailbox.

The Figma site configuration currently sets `robots.index` to `false`. Review that setting before a public launch. The temporary wordmark can be replaced when the original GULF NET logo is supplied.

## Admin enquiries inbox

After the enquiry email is sent, `api/contact.ts` also stores the submission (name, company, email, phone, service, message) in the private Supabase tables `analytics_enquiries` and `analytics_enquiry_replies` (migration `20261203003000_analytics_enquiries.sql`; RLS enabled, service-role access only). Saving is best effort: a database failure is logged generically and never fails the visitor's submission. Only enquiries submitted after this change appear. This personal data is never sent to GA4; decide a retention period and delete old rows accordingly.

Admins read enquiries and reply at `/admin/analytics` → Enquiries (`GET`/`POST /api/admin/enquiries`, admin-only, rate limited, same-origin JSON POST). Replies are emailed through Resend to the visitor with `Reply-To` and `Bcc` set to `info@gulf-net.com`, and are recorded with the sending admin's email. The default sender is the verified `GULF NET <info@send.gulf-net.com>`; to send from `info@gulf-net.com` itself, verify that domain in Resend and set `ENQUIRY_REPLY_FROM`. If a reply is sent but cannot be recorded, the UI says so.

## Confirm before launch

- Registered legal entity name, licences, certifications, and any vendor authorizations.
- Whether dial-up access is still offered.
- Available surveillance features and their applicable legal requirements.
- Whether Microsoft Dynamics AX/CRM and SharePoint services are current and whether any partner status can be stated.
- A verified physical office location if a map is required; the supplied address is a P.O. Box.
- Whether English only or reviewed English and Arabic content should be published.
- Contact numbers and email address.
