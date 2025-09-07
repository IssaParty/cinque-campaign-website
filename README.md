# Campaign Web Starter (Next.js + Stripe)

A secure, compliant starting point for a U.S. congressional campaign website with donations and a simple store.

## Features
- Next.js 14 (App Router), TypeScript
- Stripe Checkout for cards, ACH, Apple/Google Pay, Link, Cash App
- Donation form that collects **name, address, occupation, employer**
- Attestations for **citizenship/green card**, **own funds**, **not a federal contractor**, **18+**
- Store with note that **proceeds are contributions**
- Security headers, strict TypeScript, CI (build/lint), CodeQL, secrets scanning

## Setup
1. `cp .env.example .env.local` and fill in keys.
2. `npm install`
3. `npm run dev`

## Compliance checklist (non-exhaustive)
- Display the proper **FEC disclaimer** on the site footer.
- Enforce **per‑election limits** and track **aggregate per cycle** (DB required).
- Reject contributions from **prohibited sources** and **minors**.
- Collect and report contributor **name, address, occupation, employer** when aggregate > $200.
- Treat **merchandise proceeds** as contributions; apply same rules/limits.
- Add **refund policy** and **chargeback handling**.
- Maintain **PCI‑lite** posture by using Stripe Checkout/Elements; never store raw PANs.
- Provide **privacy policy** and do not sell contributor info.
- Honor **TCPA**/email marketing opt‑in for SMS/email programs.

Consult counsel and the FEC for specifics. This repo is a technical starter, not legal advice.


## Database & Prisma

This starter includes a Prisma schema for Postgres. To set up locally:

1. Install Postgres and create a database.
2. Set `DATABASE_URL` in `.env.local`.
3. Run `npx prisma generate`.
4. Run `npx prisma migrate dev --name init` to create tables.

The `lib/prisma.ts` helper exports a single Prisma client instance used across the app.

### Admin exports

An admin route exists at `/api/admin/export` which returns a CSV of donations. It is protected by HTTP Basic auth — configure `ADMIN_USER` and `ADMIN_PASS` in your environment. Use this CSV to prepare FEC filings or back-office reconciliation.

### ActBlue / WinRed

If you prefer to accept donations via ActBlue or WinRed, set the `NEXT_PUBLIC_ACTBLUE_URL` and `NEXT_PUBLIC_WINRED_URL` env vars. The donate page includes buttons that link to those services as fallbacks.


### Stripe Webhooks

This project includes a webhook handler at `/api/stripe/webhook`.

1. In Stripe Dashboard, add an endpoint for `https://yourdomain.com/api/stripe/webhook`.
2. Select `checkout.session.completed` events.
3. Copy the signing secret into `.env.local` as `STRIPE_WEBHOOK_SECRET`.
4. Test locally with:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

When a checkout session completes, the webhook persists the donor and donation into Postgres.
