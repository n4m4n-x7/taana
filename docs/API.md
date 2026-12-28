# REST API Reference

All endpoints live under `src/app/api/**` and validate inputs with Zod.

## Public & Auth
- `GET /api/health` — Database ping and runtime mode summary (`connected` vs `demo`, Gemini configured flag).
- `POST /api/locale` — Sets `taana_locale` (`en` / `hi`) and `taana_currency` cookies.
- `POST /api/auth/login` — Bcrypt credential check, issues HttpOnly JWT cookie.
- `POST /api/auth/register` — Self-registration strictly as `BUYER` or `ARTISAN`.
- `POST /api/auth/logout` — Clears session cookie.
- `POST /api/auth/demo` — Isolated role switch (`buyer`, `artisan`, `cooperative`, `reviewer` — never `ADMIN`).
- `GET /api/auth/me` — Current session summary.

## Catalogue & Verification
- `GET /api/products` — Filter by `q`, `district`, `craft`, `material`, `maxPrice`, `maxLeadTime`, `wholesale`, `sort`.
- `GET /api/products/[slug]` — Full product details, gallery, variants, workshop summary.
- `GET /api/verify?code=...&method=MANUAL|CAMERA` — Safe public lookup logging `qr_scan_events`; returns `UNKNOWN`, `REVOKED`, or trust status without PII.
- `GET /api/passports/[publicId]` — Public Craft Passport + append-only timeline + HMAC hash-chain check.
- `GET /api/passports/[publicId]/qr?format=svg|png&download=true` — Real downloadable QR code.
- `POST /api/passports/[publicId]/events` — Append-only event creation (authorized workshop/reviewer).
- `POST /api/passports/[publicId]/report` — Log suspicious/duplicate label report.
- `POST /api/passports/[publicId]/revoke` — Reviewer/Cooperative/Admin revocation appending immutable event.

## Commerce, Wholesale & Operations
- `GET|POST|DELETE /api/cart`, `POST /api/wishlist`, `POST /api/checkout` (transactional simulated demo checkout).
- `GET /api/orders`, `GET /api/orders/[id]`, `POST /api/orders/[id]/transition` (FSM + capacity restore on cancel).
- `GET|POST /api/wholesale/requests`
- `POST /api/wholesale/requests/[id]/allocate` (`persist: false` preview or `true` publish proposals by Cooperative/Admin).
- `POST /api/wholesale/allocations/[id]/respond` (`ACCEPT` reserves capacity atomically, `COUNTER`, `DECLINE`).
- `GET|POST /api/artisan/capacity`, `POST /api/artisan/products`, `PATCH /api/artisan/products/[id]`, `POST /api/artisan/upload`.
- `POST /api/cooperative/verifications/[id]` — Approve/Request Evidence/Reject trust upgrades.

## Optional Server-Only Gemini AI
- `POST /api/ai/listing-assistant`
- `POST /api/ai/wholesale-interpret`
- `POST /api/ai/translate`
- `POST /api/ai/allocation-explain`

All AI endpoints return HTTP `503` with `{ status: "unavailable", reason }` when `GEMINI_API_KEY` or `GEMINI_MODEL` is unset.
