# THIS TIME, LIVE DIFFERENTLY — 2027 digital edition

Mobile-first publisher storefront and protected delivery application. React + TypeScript, Tailwind CSS, Cloudflare Workers, D1, private R2, Flutterwave Standard v3 and Resend transactional email. The default regular price is NGN 3,000 and the introductory price is NGN 1,500. Prices are stored as integer kobo. No payment secrets or full book PDF are in this source repository.

## Current deployment

- Storefront: https://this-time-live-differently.thankgododiawa6.workers.dev/
- Admin: https://this-time-live-differently.thankgododiawa6.workers.dev/admin
- Worker: this-time-live-differently
- D1: this-time-live-differently
- Private R2: this-time-live-differently-private
- Webhook: https://this-time-live-differently.thankgododiawa6.workers.dev/api/flutterwave/webhook

The initial D1 migrations were applied and book uploaded privately. The redesigned storefront features a white and violet palette, animated book cover and reading room, six limited chapter excerpts, and full chapter one on the Free Preview page. The paid PDF is never embedded in the frontend. The real content is in R2, not in the repository; the sample is first chapter from the supplied 52-page PDF. Sales intentionally remain disabled. Test-only checkout requires an owner admin session. Do not switch on live sales until the checklist below is complete.

## Build and checks

Node 24 recommended:
```sh
npm ci
npm run check
npm test
npm run test:journey
npm run build:worker
```
The isolated journey uses in-memory SQLite to exercise the D1 queries, fake PDF bytes and **stubbed** gateway/email responses. It verifies login, denial of an anonymous test checkout, pending order, rejected unauthorised download and webhook, successful verification, idempotent checkout/fulfilment, one email and private download. It does not contact real customers, charge cards, verify real provider credentials or count test transactions as sales.

The Vite build uses React and Tailwind; the bundled Worker serves the small static storefront files and API at one hostname. `.cloudflare/worker.mjs` is generated, not tracked. The Cloudflare deployment configuration declares D1/R2 bindings; deploy the bundled Worker through Cloudflare's CLI or upload the bundle as an ES module Worker with those bindings. Keep existing secrets when redeploying. For an entirely new environment run migrations in filename order, keep R2 public URLs and custom domains disabled, upload the PDF via admin or seed its private object key in settings, and set the new HTTPS site origin. Cloudflare CLI has typed config documentation at https://developers.cloudflare.com/cf/projects/cloudflare-config/.

## Secure configuration and admin provisioning

In Cloudflare, go to Workers & Pages → this-time-live-differently → Settings → Variables and Secrets. Configure values as **secrets** (not as frontend env variables or GitHub source code):
- ADMIN_EMAIL: publisher's chosen email.
- ADMIN_INITIAL_PASSWORD: generate a unique strong password at least 14 characters long. The first successful login matching both secrets creates the sole owner; subsequent logins use the salted password hash in D1. Remove ADMIN_INITIAL_PASSWORD after verifying owner creation. There is no public registration route. Preserve the account in the password manager; recovery must be handled by an authorized operator.
- FLW_SECRET_KEY: first set the Flutterwave test secret key. Use the merchant dashboard test environment and ensure PAYMENT_MODE is test.
- FLW_SECRET_HASH: random webhook secret (matching the value in Flutterwave Settings → Webhooks). Enable retry delivery.
- RESEND_API_KEY: email provider key scoped to sending.
- EMAIL_FROM: verified sender, e.g. a real publisher display name and email on an authenticated sender domain.
- SITE_ORIGIN: canonical HTTPS origin, including custom domain if one is added.

Set Flutterwave's test/live webhook URL shown above and the secret hash in the merchant's dashboard. Card and bank transfer options depend on the merchant's enabled capabilities. The hosted Flutterwave checkout handles the payment credentials. The server calls official v3 checkout and verifies the transaction with the provider by reference/ID before setting paid, comparing exact amount, currency, reference, actual transaction ID and mode. The signed webhook is validated before verification. The checkout uses a unique order reference, per-browser idempotency token, single paid transition and email job. D1 stores payment metadata, not bank/card details. See https://developer.flutterwave.com/docs/collections-inflow/flutterwave-standard and https://developer.flutterwave.com/docs/webhooks.

If actor has no Cloudflare dashboard access, an authorized operator can configure Worker secrets; do not send long-lived credentials in ordinary chat or include them in source.

## Launch checklist

1. Configure admin secrets and sign in. Confirm role and remove the bootstrap password after first sign-in.
2. Upload/replace optional cover and confirm author, contact, pricing and announcement in Book & website. The sourced PDF is already privately uploaded; full product remains private.
3. Have publisher review/edit Privacy, Terms and Refund Policy; confirm seller identity and local obligations. Mark legal approved only after review.
4. Configure Flutterwave **test** secrets and Resend verified sender. Enable checkout in admin. Test mode only accepts an authenticated publisher owner. Use a controlled test email and test credentials. Verify successful/failed/pending/cancelled checkout with real Flutterwave sandbox, inspect webhook deliveries and the D1 order, receipt, and expiring PDF link. Retry checkout and callback; one order must stay one order. Test recovery and verify an unauthenticated URL fails. Test email receipt and receiver-opened file on a phone.
5. Review support contact and all live copy. Verify mobile rendering and UTM attribution at a phone-sized viewport. Configure Meta Pixel and GA4 IDs in admin only if desired (optional tracking respects consent). Purchases are claimed once server-side after a successful live verification; do not treat never-consented visitors as measurable.
6. Disable sales. Replace test secret with LIVE secret, match PAYMENT_MODE to live, confirm webhook secret and actual payment methods. Use a controlled real payment only with express merchant authorization. Enable sales after signoff, monitor and reconcile with the processor.
7. Keep the PDF private. Downloads are scoped to paid orders by a random or signing-secret-derived 24-hour bearer token with a usage limit, and recovery verifies access to purchase email. Tokens should be kept confidential. Personalized watermarking is an optional future hardening step, not currently applied. No anti-piracy feature can completely prevent redistribution.

## Production limitations and operational maintenance

Real provider and email end-to-end verification, mobile device testing, publisher legal review, and first owner provisioning remain launch blockers. No real or fake testimonials are present. Admin analytics are actual order/event counts, excluding test purchases from live revenue. Campaign attribution is UTM-based, not a connected ad-platform reporting API. Pending transactions are verified via browser return/status request or webhook; monitor delayed webhook and email failure queues and reconcile manually before launch. Recovery will not reveal whether an email has a purchase. For higher traffic, use native static assets deployment, scheduled durable reconciliation/email retry, automated backups, admin MFA and a security review. Pricing and legal obligations must be reviewed before enabling live charges.

## GitHub

Initialized local Git source and prepared CI checks. Connect the GitHub repository and preserve the private R2 separation. This codebase excludes the actual PDF and all secrets.
```sh
git init -b main
git add .
git commit -m "Initial eBook storefront and verified delivery backend"
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```
Do not commit the private PDF, Worker secret values or generated build files.
