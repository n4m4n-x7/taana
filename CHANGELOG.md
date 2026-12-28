# Changelog

## [0.1.0] — 2026-12-28 (Hack Uttar Pradesh 2026 MVP)

### Added
- Editorial Next.js 16 + Tailwind CSS v4 design system with self-hosted Instrument Serif, Manrope, and Noto Sans Devanagari fonts.
- 34-table normalized PostgreSQL schema with Drizzle ORM, version-controlled SQL migration (`drizzle/0000_init_taana_schema.sql`), dual-mode Neon/PGlite adapter, and idempotent realistic demo seeding.
- 42 App Router pages covering public storefront, Craft Passports, QR verification (`jsQR` + manual fallback), Wholesale brief, Buyer, Artisan (Hindi-first mobile), Cooperative, and Admin/Reviewer workspaces.
- 33 Zod-validated REST API routes with server-side RBAC, append-only SHA-256 + HMAC-SHA256 provenance verification, suspicious scan reporting, and passport revocation.
- Deterministic capacity-aware wholesale allocation engine with shortfall detection, earliest feasible date search, atomic reservation updates, and cancellation capacity restoration.
- Optional server-only Google Gemini integration (`@google/genai`) reading `GEMINI_API_KEY` and `GEMINI_MODEL` with explicit unavailable/manual fallback states.
- Automated Vitest unit/concurrency tests, Playwright E2E tests, 12 rendered Mermaid diagrams (`.mmd`, `.svg`, `.png`), and full `docs/` engineering package.
