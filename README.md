# WatchSeq AI web app

The unified marketing and authenticated web experience for WatchSeq AI, intended for `app.seqorbit.com`.

## Run locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_URL` to the existing WatchSeq FastAPI base URL. The web app uses these backend endpoints without duplicating backend logic:

- `POST /auth/signup`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
- `POST /auth/forgot-password`, `POST /auth/reset-password`
- `GET /auth/me/export`, `DELETE /auth/me`
- `GET/POST /monitors`, `PATCH/DELETE /monitors/{id}`
- `GET /usage`
- `POST /extract`
- `POST /billing/checkout`, `GET /billing/status`

`POST /extract` is intentionally sent `{ "url", "instruction" }`. The shared FastAPI backend must support fetching a public URL server-side when `page_text` is omitted, using its existing `fetch_page_text()` pipeline. If that contract has not been extended yet, this screen is ready but blocked on that small backend change.

## Authentication

Access tokens live only in memory. The MVP refresh token is stored in `localStorage`, with rotation supported. A 401 triggers one refresh-and-retry. The `watchseq_session` cookie is only a non-sensitive route-navigation hint for Next middleware; every real authorization decision remains with FastAPI. Before significant payment volume, move refresh tokens to secure, backend-set `httpOnly` cookies.

Password reset is available at `/forgot-password` and `/reset-password?token=…`. The forgot-password screen deliberately gives the same response for every email and every backend outcome to avoid account enumeration.

The authenticated `/dashboard/account` route supports complete JSON export and password-plus-`DELETE` account deletion. Subscription-cancellation failures are displayed using the backend's specific error detail.

## Usage and rate limits

The Monitors, Extract, and Billing screens read live limits from `GET /usage`. Extraction is disabled when a finite monthly limit is reached and links to the billing screen. The shared API wrapper converts every HTTP 429 into:

`You're doing that a bit too fast — try again in a few minutes`

Call sites render that message through their existing inline error UI.

## Legal routes

`/privacy` and `/terms` describe the current email/password authentication, monitor and extraction storage, Google Gemini processing, Razorpay billing, Resend email, account export, and deletion flows. Both pages and the signup form link to each other, and both are linked from the footer. They are product-accurate drafts and explicitly require qualified legal review before reliance.

## Billing

Checkout redirects in the same tab to the `checkout_url` returned by FastAPI. Configure Razorpay to return to:

`https://app.seqorbit.com/dashboard/billing/success`

That page polls `/billing/status` for up to 30 seconds. It never grants Pro based on query parameters or the redirect; the verified backend webhook remains authoritative.

The marketing page preserves the published USD copy (`$12/mo`, `$9/mo annually`). Before launch, reconcile it with the actual Razorpay plan currency and amount. If the backend charges the planned `₹999/mo`, update the marketing price in `app/page.tsx` before deployment so checkout and display cannot disagree.

## Manual launch steps

1. Point `app.seqorbit.com` DNS to the Vercel project.
2. Set `NEXT_PUBLIC_API_URL` in Vercel.
3. Add `https://app.seqorbit.com` to the FastAPI CORS allowlist.
4. Configure Razorpay callback/redirect to the success route above and its webhook to the existing backend endpoint.
5. Update the existing SeqOrbit WatchSeq product CTA to `https://app.seqorbit.com/signup`.
6. Confirm displayed price/currency against the live Razorpay plan.

## Design source

Tokens in `app/globals.css` were extracted from the live `seqorbit.com` stylesheet on 2026-07-25. The exact published `icon-mark-light.svg` is included under `public/brand/`.
