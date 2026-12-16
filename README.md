# Samiksha Shinde Academy

Live Vedic astrology and Tarot courses, taught by Samiksha Shinde inside her own website.
Built by NexForge Studio to the **Platform Blueprint, Revision 2**.

This repository currently holds **Phase 1: Foundation and public site**.

| Layer | Technology |
| --- | --- |
| Frontend | React + Vite (React Router framework mode), Tailwind CSS. Public pages prerendered to static HTML |
| Hosting | Cloudflare Pages |
| API | Cloudflare Workers (Hono) at `/api/*` on the same domain |
| Database | Neon Postgres through Cloudflare Hyperdrive |
| Login | Better Auth: email one-time code, HTTP-only session cookies, Owner / Moderator / Student roles |
| Email | Amazon SES (printed to the console in local development) |
| Later phases | Razorpay (Phase 2), Mux Live (Phase 3), Durable Objects Q&A (Phase 4) |

## Repository layout

```
web/      React + Vite site: public pages, login, student dashboard, admin
api/      Cloudflare Worker: auth, public course API, contact form, admin API
  migrations/   SQL schema (all 16 launch tables from blueprint section 7)
  scripts/      migration + seed runner
shared/   Types and seed content shared by web and api
```

## What Phase 1 includes

- Design system in the approved "Quiet temple, modern school" direction: ivory paper, deep ink, saffron actions, aged-brass lines, Fraunces + Inter, chart-grid motif, reduced-motion support.
- Prerendered public pages: Home, About, Course, Live classes, FAQ, Contact, and the four policy pages Razorpay checks (Terms, Privacy, Refunds, Delivery). Price, date and seats refresh from the API after load.
- Email-code sign in (account created on first sign in), roles, rate limits stored in Postgres, optional Turnstile check.
- Basic student dashboard (next class, countdown, profile).
- Admin: overview and the single "Course and class" form, with server-side validation and an audit log.
- Checkout page with the identity step and order summary. Payment is Phase 2.
- Full Neon schema for the launch, including orders, payments, enrolments and webhook idempotency tables.

## Local development

Requirements: Node 22, a local Postgres 16 (or a Neon branch).

```bash
npm install

# 1. Database (local Postgres example)
createdb academy
DATABASE_URL=postgres://academy:academy@localhost:5432/academy npm run db:migrate -w api

# 2. API secrets
cp api/.dev.vars.example api/.dev.vars     # set OWNER_EMAILS to your email
# Point api/wrangler.jsonc > hyperdrive.localConnectionString at your database

# 3. Run (two terminals)
npm run dev:api     # Worker on http://127.0.0.1:8787
npm run dev:web     # Site on http://localhost:5173 (proxies /api to the Worker)
```

Sign in at `/login`. Without SES keys the 6-digit code is printed in the API terminal.
An email listed in `OWNER_EMAILS` becomes Owner on first sign in and sees `/admin`.

Checks: `npm run typecheck`, `npm test`, `npm run build`.

## Deploying

1. **Neon**: create the project in `aws-ap-southeast-1` (Singapore). Run `npm run db:migrate -w api` with the direct connection string. Add `OWNER_EMAIL=...` to promote an existing user.
2. **Hyperdrive**: `npx wrangler hyperdrive create academy-db --connection-string="<Neon URL>"`, then put the id in `api/wrangler.jsonc`.
3. **Worker**: set `SITE_URL`, `EMAIL_FROM`, `CONTACT_TO_EMAIL`, `OWNER_EMAILS` in `wrangler.jsonc`, uncomment `routes` with the real domain, then:
   ```bash
   cd api
   npx wrangler secret put BETTER_AUTH_SECRET
   npx wrangler secret put SES_ACCESS_KEY_ID
   npx wrangler secret put SES_SECRET_ACCESS_KEY
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler deploy
   ```
4. **Pages**: connect this repo. Root directory `web`, build command `npm run build`, output `build/client`. Set the `VITE_*` variables from `web/.env.example`, plus `ACADEMY_API_URL` so prerendered pages carry the live course details. `public/_redirects` serves the app pages from the SPA shell.

**Secrets never go in the repo or the React bundle.** Only `VITE_*` values reach the browser, and those are public by design.

## Roadmap

| Phase | Scope |
| --- | --- |
| 1 (this) | Foundation, public site, login, roles, course admin form |
| 2 | Razorpay checkout, signature and webhook verification, enrolments, receipts, refunds, reconciliation |
| 3 | Live Classroom, Mux signed playback, player states, watermark, one-device rule, recordings |
| 4 | Durable Object Q&A, moderation, announcements, Control Room, email reminders |
| 5 | Security review, OBS setup, full 5-hour rehearsal with 50 to 100 viewers |
