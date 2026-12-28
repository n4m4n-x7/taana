# System Architecture

TAANA is a Next.js 16 App Router (Node.js runtime) commerce, provenance, and capacity-aware wholesale platform built with strict separation between deterministic business logic, database-enforced invariants, optional server-only AI assistance, and static preview artifacts.

> Every diagram below is synchronized in **4 formats** inside [`docs/diagrams/`](./diagrams/README.md): editable **Mermaid (`.mmd`)**, editable **draw.io XML (`.drawio`)**, flat vector **SVG (`.svg`)**, and **3840px PNG (`.png`)**.

## 01 — System Architecture (Presentation Overview)

![System Architecture — Presentation Overview](./diagrams/01-system-architecture.png)

Source: [`01-system-architecture.mmd`](./diagrams/01-system-architecture.mmd) · [`01-system-architecture.drawio`](./diagrams/01-system-architecture.drawio) · [`01-system-architecture.svg`](./diagrams/01-system-architecture.svg)

## 01B — Detailed Engineering View

Shows the exact **42 App Router pages**, **33 REST API route handlers**, `src/lib/*` domain services, dual PostgreSQL adapters, object storage modes, security headers (`next.config.ts`), and dashed boundaries for declared-only future integrations.

![System Architecture — Detailed Engineering View](./diagrams/01b-system-architecture-detailed.png)

Source: [`01b-system-architecture-detailed.mmd`](./diagrams/01b-system-architecture-detailed.mmd) · [`01b-system-architecture-detailed.drawio`](./diagrams/01b-system-architecture-detailed.drawio) · [`01b-system-architecture-detailed.svg`](./diagrams/01b-system-architecture-detailed.svg)

## Layer Breakdown

1. **Presentation Layer (`src/app`, `src/components`, `src/features`):** Next.js 16 App Router combining Server Components (SSR database reads, cookie-driven locale/currency, zero secret leakage) with focused Client Components (`MarketplaceBrowser`, `QrVerifyClient`, `AllocationDeskClient`, `ArtisanProductFormClient`). Security headers (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `camera=(self)`) are set in `next.config.ts`; there is no middleware/proxy file.
2. **Application & API Layer (`src/app/api/**`):** 33 Node.js runtime Route Handlers using Zod validation, HS256 JWT cookies (`jose`) with `bcryptjs` password hashing, explicit role checks (`hasRole()`), and workshop ownership guards (`canManageWorkshop()`).
3. **Domain Engines (`src/lib/**`):**
   - `capacity-engine.ts`: Pure deterministic wholesale allocation engine (zero LLM math).
   - `provenance.ts`: Append-only SHA-256 hash chain + HMAC-SHA256 integrity verifier (PostgreSQL-attested, not a public blockchain).
   - `order-lifecycle.ts`: Explicit 12-state finite state machine with role guards.
   - `gemini.ts`: Server-only `@google/genai` wrapper returning explicit `ok`, `unavailable`, or `error` states.
   - `money.ts`: Integer minor-unit (`paise`) currency math and indicative export estimates.
   - `storage.ts`: Vercel Blob REST integration when `BLOB_READ_WRITE_TOKEN` is set; local `./public/uploads` in demo mode.
4. **Persistence Layer (`src/db/**`):** Drizzle ORM managing **34 normalized PostgreSQL tables** (`drizzle/0000_init_taana_schema.sql`). Connected mode uses `pg` Pool (max 10, TLS `rejectUnauthorized: true`) by default against Neon pooled endpoints (with opt-in `neon-http` via `TAANA_USE_NEON_HTTP=true`). Explicit demo mode uses embedded `@electric-sql/pglite` persisted to `./.taana-data/pgdata`.

## Dual-Mode Principle (No Silent Fallback)

- `TAANA_MODE=connected` requires `DATABASE_URL` and throws immediately if absent (and rejects weak/missing `AUTH_SECRET` or `PROVENANCE_HMAC_SECRET` in production).
- `TAANA_MODE=demo` (or unset `DATABASE_URL`) explicitly runs local embedded PostgreSQL (`./.taana-data/pgdata`) and displays a persistent mode banner.

## Core Operational & Security Diagrams

### 07 — Deterministic Capacity Allocation Algorithm
![Capacity Allocation Algorithm](./diagrams/07-capacity-allocation-algorithm.png)

### 08 — Distributed Order Fulfilment & Capacity Locking
![Distributed Order Fulfilment](./diagrams/08-distributed-order-fulfilment.png)

### 10 — Order Lifecycle Finite State Machine (12 States)
![Order State Machine](./diagrams/10-order-state-machine.png)

### 12 — Deployment Architecture
![Deployment Architecture](./diagrams/12-deployment-architecture.png)

### 13 — Data Privacy, Trust Boundaries & Access Control
![Data Privacy and Access Control](./diagrams/13-data-privacy-access-control.png)

---

See the complete 15-plate index (including **02/02B ERDs**, **03 Craft Passport Verification**, **04 QR Provenance Sequence**, **05 Artisan Onboarding**, **06 Buyer Journey**, **09 Production Lifecycle**, and **11 Gemini AI Integration**) in [`docs/diagrams/README.md`](./diagrams/README.md).
