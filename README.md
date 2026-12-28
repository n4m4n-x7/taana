![TAANA Banner](./public/brand/taana-banner.svg)

# TAANA — Craft Commerce & Provenance for Uttar Pradesh

**Made by hand. Known by name.**

TAANA is a functional, full-stack craft commerce, product provenance, and capacity-aware wholesale platform built for **Hack Uttar Pradesh 2026 — Problem Statement 02 (ODOP & Cultural Heritage Tech)**. It centers on **Lucknow Chikankari** and demonstrates seven additional Uttar Pradesh One District One Product (ODOP) districts.

> **Interactive Static Preview (GitHub Pages):** https://n4m4n-x7.github.io/taana/  
> Note: GitHub Pages hosts a static interactive showcase (editorial design, 8-district explorer, sample Craft Passport + QR lookup, browser-side deterministic wholesale allocation calculator, Hindi/English toggle, diagrams, and screenshots). The full-stack Next.js 16 + PostgreSQL + Auth + Gemini runtime requires Node.js server hosting such as **Vercel + Neon** (see [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)).

## Hackathon & Team

- **Hackathon:** Hack Uttar Pradesh 2026 (Problem Statement 02 — ODOP & Cultural Heritage Tech)
- **Team:** QUAD
- **Institution:** Centre for Advanced Studies, AKTU Lucknow

| Member | Role |
| --- | --- |
| Vikki Kharwar | Team Leader and Product |
| Shivam Shukla | Backend and Architecture |
| Shubh Rai | Frontend and User Experience |
| Nishant Kumar | Quality Engineering and Deployment |

## Problem & Target Audience

TAANA addresses five operational challenges facing micro-scale ODOP artisans, cooperatives, and domestic/international buyers:
1. Difficulty tracing a handmade piece back to its workshop and craftsperson.
2. Limited visibility into weekly artisan production capacity.
3. Inability of a single small household workshop to fulfil large wholesale orders alone.
4. Lack of transparent stage-by-stage production and dispatch tracking.
5. Language and digital literacy barriers for Hindi-speaking makers.

## Product Screenshots (Captured from Running Build)

| Desktop Editorial Homepage | Mobile Homepage (390px) |
| --- | --- |
| ![Homepage desktop](./docs/screenshots/01-homepage-desktop.png) | ![Homepage mobile](./docs/screenshots/02-homepage-mobile.png) |

| Lucknow Marketplace | Craft Passport & QR Verification |
| --- | --- |
| ![Marketplace](./docs/screenshots/03-marketplace-lucknow.png) | ![Craft Passport](./docs/screenshots/04-craft-passport.png) |

| Cooperative Allocation Engine | Artisan Hindi Workspace (Mobile) |
| --- | --- |
| ![Allocation engine](./docs/screenshots/06-cooperative-allocation.png) | ![Artisan Hindi mobile](./docs/screenshots/07-artisan-hindi-mobile.png) |

| Distributed 60-Piece Order Timeline | Unknown QR Safety Handling |
| --- | --- |
| ![Distributed order](./docs/screenshots/08-buyer-distributed-order.png) | ![Unknown QR verify](./docs/screenshots/05-verify-unknown.png) |

## Working Demonstration Instructions

1. Start the app locally (`npm run dev` or `npm run build && npm run start`).
2. Visit `/demo` and explore four isolated fictional roles (**no public admin access**):
   - **Buyer (London Boutique):** Inspect `ord-whl-60-live` (`60 ordered · 42 completed · 12 quality review · 6 in production`).
   - **Cooperative Manager:** Open `/cooperative/allocation`, select `WHL-2026-0101` (60 Chikankari kurtas in 30 days, ₹2,500 budget), and run the deterministic capacity engine.
   - **Artisan (Hindi mobile):** Opens in हिन्दी with large touch controls to accept proposals, edit weekly capacity, log progress, and print QR labels.
   - **Verification Reviewer:** Approve evidence upgrades or revoke identifiers on `/admin/verifications`.
3. Test QR verification states on `/verify`:
   - `LKO-CHK-2026-0042` (Cooperative reviewed, 8 append-only hash-chained steps)
   - `LKO-CHK-2026-0043` (Independently verified demo record)
   - `LKO-CHK-2026-0099` (Revoked identifier)
   - `UNKNOWN-FAKE-404` (Unknown identifier + suspicious scan report)

## Core Differentiators

- **Honest Craft Passport (Not Fake Blockchain):** Append-only PostgreSQL event log verified with SHA-256 chaining and HMAC-SHA256 via Node.js `crypto`. Distinct trust states (`SELF_DECLARED`, `COOPERATIVE_REVIEWED`, `INDEPENDENTLY_VERIFIED`, `UNDER_REVIEW`, `REVOKED`, `UNKNOWN`).
- **Deterministic Capacity-Aware Wholesale Engine:** Zero LLM arithmetic. Filters workshops by craft, district, material, quality tier, and budget, honors Mon–Sat schedules, committed reservations, and finishing buffers, and calculates shortfalls plus earliest feasible dates. Atomic SQL conditional updates prevent double booking; cancellations restore capacity.
- **Hindi-First Artisan Workspace:** Mobile-friendly touch controls in natural Devanagari Hindi (`मेरे उत्पाद`, `नए ऑर्डर`, `उत्पादन क्षमता`, `क्यूआर कोड डाउनलोड करें`) with optional Gemini listing assistance and complete manual fallback.

## System Architecture & Technical Diagrams

![System Architecture — Presentation Overview](./docs/diagrams/01-system-architecture.png)

All **15 technical diagrams** covering 13 topics (including simplified presentation & detailed engineering views) are exported in **Mermaid (`.mmd`), editable draw.io XML (`.drawio`), vector SVG (`.svg`), and 3840px PNG (`.png`)** under [`docs/diagrams/`](./docs/diagrams/README.md):

| Core Flow | Diagram |
| --- | --- |
| Detailed Route & Module Architecture | [01B (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/01b-system-architecture-detailed.png) |
| Craft Passport Trust States & Verification | [03 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/03-craft-passport-verification.png) |
| QR Verification Sequence | [04 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/04-qr-provenance-sequence.png) |
| Deterministic Capacity Allocation Engine | [07 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/07-capacity-allocation-algorithm.png) |
| Distributed Fulfilment & Capacity Locking | [08 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/08-distributed-order-fulfilment.png) |
| Order State Machine (12 States) | [10 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/10-order-state-machine.png) |
| Gemini AI Guardrails & Manual Fallback | [11 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/11-gemini-ai-integration.png) |
| Deployment Architecture (Vercel / PGlite / Pages) | [12 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/12-deployment-architecture.png) |
| Data Privacy, RBAC & Trust Boundaries | [13 (`mmd` · `drawio` · `svg` · `png`)](./docs/diagrams/13-data-privacy-access-control.png) |

![Deterministic Capacity Allocation Algorithm](./docs/diagrams/07-capacity-allocation-algorithm.png)

## Technology Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4, Radix UI primitives, Lucide icons, Motion for React, React Hook Form, Zod, Recharts, self-hosted `@fontsource` Instrument Serif, Manrope, and Noto Sans Devanagari.
- **Backend & Data:** Next.js Node.js runtime Route Handlers (33 endpoints), Drizzle ORM, Neon serverless PostgreSQL (`pg` pooled TLS default; opt-in `@neondatabase/serverless` HTTP) for connected mode, and explicit embedded local PostgreSQL (`@electric-sql/pglite`) for demonstration mode.
- **AI:** Official `@google/genai` SDK (server-only, reads `GEMINI_API_KEY` and `GEMINI_MODEL`, Zod-validated JSON output, 15s timeout, graceful manual fallback when unconfigured).
- **QR & Testing:** `qrcode` (SVG/PNG generation), `jsqr` (client-side camera decoding + manual fallback), Vitest (unit & PGlite concurrency tests), Playwright (E2E against real Chrome).

## Database Overview

34 normalized PostgreSQL tables defined in [`src/db/schema.ts`](./src/db/schema.ts) and version-controlled in [`drizzle/0000_init_taana_schema.sql`](./drizzle/0000_init_taana_schema.sql). See [`docs/DATABASE.md`](./docs/DATABASE.md), the [core ERD (`02`)](./docs/diagrams/02-entity-relationship-diagram.png), and the [full 34-table ERD (`02B`)](./docs/diagrams/02b-entity-relationship-full.png).

![Entity Relationship Diagram — Core Domain](./docs/diagrams/02-entity-relationship-diagram.png)

## Installation & Setup

```bash
npm ci --legacy-peer-deps
cp .env.example .env.local
```

### Local Explicit Demonstration Mode (Zero External Credentials)

When `DATABASE_URL` is unset, TAANA explicitly runs in **Demonstration Mode** backed by local embedded PostgreSQL (`@electric-sql/pglite`) persisted under `./.taana-data/pgdata`:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

### Neon Serverless PostgreSQL Setup (Connected Mode)

1. Create a Neon PostgreSQL database project and copy the pooled connection string to `DATABASE_URL` (and optional direct string to `DIRECT_DATABASE_URL`).
2. Set `TAANA_MODE=connected`, `AUTH_SECRET`, and `PROVENANCE_HMAC_SECRET` (minimum 16 chars; 32+ random bytes recommended).
3. Run `npm run db:migrate && npm run db:seed`. TAANA **refuses to silently substitute demo data** if connected mode fails.

### Gemini AI Setup

Set `GEMINI_API_KEY` and a currently supported stable `GEMINI_MODEL` (for example `gemini-2.5-flash`) exclusively on the server (never `NEXT_PUBLIC_`). No model ID is hardcoded.

### Seed Instructions

`npm run db:seed` runs idempotently (`onConflictDoNothing`), populating 8 UP ODOP districts, 8 crafts, 11 workshops (4 Lucknow), 12 fictional artisans, 24 products, 20 Craft Passports, 8 wholesale requests, and 12 orders.

## Test Commands

```bash
npm run lint
npm run typecheck
npm run test:unit      # Vitest unit + real PostgreSQL concurrency integration tests
npm run build          # Production Next.js build
npm run test:e2e       # Playwright E2E against running production server
npm run diagrams       # Regenerate all 15 diagrams (.mmd/.drawio/.svg/3840px .png)
```

## Deployment Instructions

Vercel-compatible configuration is included in [`vercel.json`](./vercel.json) (`bom1` Mumbai region). See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for environment setup, Neon pooling, and CI pipeline details ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)).

## Security & Privacy Considerations

- Private artisan phone numbers, home addresses, and KYC notes are isolated in private tables/columns and never returned on public `/passport` or `/verify` endpoints.
- Passwords hashed with `bcryptjs`; sessions stored in `HttpOnly`, `SameSite=Lax` HS256 JWT cookies via `jose`.
- `/demo` switching strictly excludes `ADMIN`.
- See [`SECURITY.md`](./SECURITY.md).

## Current Limitations & Roadmap

- No live payment gateway processing (simulated demo ledger only).
- Indicative fixed currency conversion & export freight estimates (not live FX/carrier APIs).
- Not a public blockchain; hash-chain integrity is server-attested inside PostgreSQL.
- No SMS/WhatsApp OTP or voice-note transcription yet (planned in [`docs/PILOT_PLAN.md`](./docs/PILOT_PLAN.md)).
- Full list in [`docs/LIMITATIONS.md`](./docs/LIMITATIONS.md).

## Team Responsibilities

- **Vikki Kharwar** — Problem discovery, ODOP domain framing, wholesale workflow spec, demo narrative.
- **Shivam Shukla** — PostgreSQL schema, Drizzle migrations, deterministic allocation engine, RBAC & provenance integrity.
- **Shubh Rai** — Visual identity, editorial design system, Hindi/English UX, responsive marketplace & artisan screens.
- **Nishant Kumar** — Automated tests (Vitest/Playwright), CI workflow, deployment config, docs & diagram pipeline.

## References & Third-Party Credits

- See [`docs/REFERENCES.md`](./docs/REFERENCES.md) for ODOP & GI registry sources and package attributions.
- **Illustrative imagery:** 12 raster craft editorial images were generated specifically for this demonstration with cohesive lighting; 3 district plates (Kannauj, Saharanpur, Gorakhpur) are bespoke local SVG editorial illustrations. None depict real artisans or official government certification marks.

## AI-Assisted Development Disclosure

This repository was developed with AI-assisted coding tools for scaffolding, editorial asset generation, and documentation structuring. All architectural boundaries, deterministic algorithms, SQL migrations, test executions, and verification runs were reviewed and validated directly in this workspace. Runtime Gemini AI integration (`@google/genai`) is strictly optional and separated from financial, capacity, and provenance integrity logic.
