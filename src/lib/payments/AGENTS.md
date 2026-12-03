# SvelteKit Payments Module Rules

## Architecture

- Client-safe credit pack catalog lives in `$lib/payments/config.ts`.
- Server-only payment provider credentials live in `$lib/server/payments/config.ts`.
- Cryptographic webhook signature verifiers live in `$lib/server/payments/webhook-verify.ts`.
- Server-side atomic credit ledger & idempotent purchase recording live in `$lib/server/payments/credits.ts`.
- Webhook routes are in `src/routes/api/webhooks/polar/+server.ts` and `stripe/+server.ts`.

## Security Prohibitions (NON-NEGOTIABLE)

- ❌ **NEVER** expose API keys (`POLAR_ACCESS_TOKEN`, `STRIPE_SECRET_KEY`, webhook secrets) outside `$lib/server/`.
- ❌ **NEVER** trust client-supplied credit package amounts.
- ❌ **NEVER** process webhooks without cryptographic signature verification (`@polar-sh/sdk/webhooks` or HMAC-SHA256 + `timingSafeEqual`) and idempotency via `Purchase` unique keys.
- ❌ **NEVER** deduct credits using read-then-write; use atomic conditional updates inside `db.$transaction`.
- ✅ **ALWAYS** validate positive safe integers and guarantee non-negative balance before deduction.
