# System Architecture

![System Architecture](./diagrams/01-system-architecture.png)

## Layer Breakdown

1. **Presentation Layer (`src/app`, `src/components`, `src/features`):** Next.js 16 App Router combining Server Components (SSR database reads, cookie-driven locale/currency, zero secret leakage) with focused Client Components (`MarketplaceBrowser`, `QrVerifyClient`, `AllocationDeskClient`, `ArtisanProductFormClient`).
2. **Application & API Layer (`src/app/api/**`):** 33 Node.js runtime Route Handlers using Zod request validation, explicit role and workshop ownership authorization, and structured JSON responses.
3. **Domain Engines (`src/lib/**`):**
   - `capacity-engine.ts`: Pure deterministic wholesale allocation engine.
   - `provenance.ts`: Append-only SHA-256 hash chain + HMAC-SHA256 integrity verifier.
   - `order-lifecycle.ts`: Explicit 12-state finite state machine with role guards.
   - `gemini.ts`: Server-only `@google/genai` wrapper returning explicit `unavailable`/`error` states.
   - `money.ts`: Integer minor-unit (`paise`) currency formatting and indicative FX/export estimates.
4. **Persistence Layer (`src/db/**`):** Drizzle ORM targeting PostgreSQL (`pg` Pool / `@neondatabase/serverless` when `DATABASE_URL` is configured, or embedded `@electric-sql/pglite` when running in explicit local demo mode).

## Dual-Mode Principle (No Silent Fallback)

- `TAANA_MODE=connected` requires `DATABASE_URL` and throws immediately if absent.
- `TAANA_MODE=demo` (or unset `DATABASE_URL`) explicitly uses local embedded PostgreSQL (`./.taana-data/pgdata`) and displays a persistent mode banner in the header.
