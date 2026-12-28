# Security Policy

## Reporting a Vulnerability

If you discover a security or privacy issue in TAANA, please open a private security advisory in the repository or contact Team QUAD directly through the hackathon organizers.

## Implemented Controls

- **Server-only secrets:** `DATABASE_URL`, `AUTH_SECRET`, `PROVENANCE_HMAC_SECRET`, and `GEMINI_API_KEY` are never exposed via `NEXT_PUBLIC_`.
- **Authentication:** `bcryptjs` password hashing and `HttpOnly`, `SameSite=Lax` HS256 JWT cookies signed with `jose`.
- **Authorization:** Every mutating API route verifies session identity, role, and workshop ownership server-side (verified via automated RBAC check returning HTTP 403 on cross-workshop product edit attempts).
- **Demo isolation:** `/api/auth/demo` strictly allows switching among `buyer`, `artisan`, `cooperative`, and `reviewer` accounts flagged `isDemoAccount = true`; it never grants `ADMIN`.
- **PII separation:** Private artisan phone numbers, home addresses, and internal KYC notes are omitted from all public `/passport` and `/verify` payloads.
- **No silent fallback:** Setting `TAANA_MODE=connected` without `DATABASE_URL` throws fast instead of silently substituting demo data.
- **Security headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and scoped `Permissions-Policy`.

## Known Security Limits (Prototype)

- No rate limiting / WAF configured on `/api/auth/login` or `/api/verify` (recommended via Vercel/Upstash before public pilot).
- Local disk image uploads (`/public/uploads`) are strictly for demo mode; use signed Vercel Blob / S3 uploads in production.
- No hardware MFA or external OAuth provider yet.
