# GULF NET website

## Development

Install dependencies with `npm install`, start the site with `npm run dev`, and create a production build with `npm run build`. Use `npm run preview` to preview the build and `npx tsc --noEmit` to check types.

Vite uses port `8443` by default; set `PORT` to change it. `FIGMA_DEV_SERVER_HOST` controls the development server host, and `FIGMA_PUBLIC_URL` sets the build's public base path when needed.

## Analytics

The site loads Google Tag Manager container `GTM-TSHRT3CT`. Configure and publish a Google tag with the GA4 measurement ID in that container; installing the container alone does not enable GA4. Configure and verify page views for the hash-based service and solution routes in GA4 or Tag Manager, avoiding duplicate page views if both are configured. Section anchor changes should not be counted as separate pages. Review consent requirements before enabling analytics for visitors.

## Deployment and enquiries

Deploy the project to Vercel using the Vite framework preset, with `npm run build` and `dist` as the output directory. Vercel also deploys `api/contact.ts` as a serverless function; deploying only `dist` to a static host does not provide the contact endpoint. The Vercel configuration includes the function's TypeScript dependencies, and the project selects Node.js 24 to run them. Service URLs use hash-based client-side routing, so they do not need server-side route rewrites. Because those URLs share one HTML document, search engines and social previews may not see individual service metadata; use server-rendered or pre-rendered routes before relying on page-specific SEO.

The contact form sends enquiries through Resend from `info@send.gulf-net.com` to `info@gulf-net.com`, with the visitor's email as Reply-To. After the enquiry is accepted, it sends the visitor a confirmation containing their enquiry and a brief company profile. If the confirmation fails, the form reports that separately and does not ask the visitor to submit their enquiry again. Configure `RESEND_API_KEY` as a server-side environment variable in Vercel for each deployment environment, and verify `send.gulf-net.com` in the Resend account associated with that key. Never prefix the key with `VITE_` or put it in client-side code. Redeploy after changing environment variables. Acceptance by Resend does not guarantee final delivery; check Resend's delivery logs for failures.

The Vite development server exposes the same contact handler locally using `RESEND_API_KEY` from `.env.local`; restart it after changing the key. Submitting the form in development sends a real email. `npm run preview` serves only the static build and does not run the endpoint; use `vercel dev` or a Vercel preview deployment to test the deployed function. The existing `CONTACT_EMAIL` variable is not needed; the recipient is fixed in the function. Before public launch, configure Vercel Firewall rate limiting or a comparable server-side anti-abuse control on `POST /api/contact`, and review the privacy policy and retention practices for Resend and the recipient mailbox.

The Figma site configuration currently sets `robots.index` to `false`. Review that setting before a public launch. The temporary wordmark can be replaced when the original GULF NET logo is supplied.

## Confirm before launch

- Registered legal entity name, licences, certifications, and any vendor authorizations.
- Whether dial-up access is still offered.
- Available surveillance features and their applicable legal requirements.
- Whether Microsoft Dynamics AX/CRM and SharePoint services are current and whether any partner status can be stated.
- A verified physical office location if a map is required; the supplied address is a P.O. Box.
- Whether English only or reviewed English and Arabic content should be published.
- Contact numbers and email address.
