# TAANA Technical Diagram Collection

Enterprise-grade, source-verified diagrams matching the actual TAANA repository (`src/app/**`, `src/db/schema.ts`, `src/lib/*`, `vercel.json`, `.github/workflows/`).

Every diagram is exported in **four synchronized formats**:
- **`.mmd`** — Editable Mermaid source (validated by live `mermaid.render()`)
- **`.drawio`** — Editable mxGraph XML (open directly in diagrams.net / VS Code Draw.io)
- **`.svg`** — Crisp flat vector graphic (zero gradients, zero shadows)
- **`.png`** — 3840px high-resolution presentation raster (`Manrope` self-hosted)

## Palette & Visual Standards

| Role | Color |
| --- | --- |
| Canvas | Warm ivory `#FAF8F2` |
| Primary | Forest green `#173F35` |
| Secondary | Sage `#DDE8DF` |
| Accent | Terracotta `#A44832` |
| Text | Deep ink `#1C2924` |
| Connector | Slate green `#64756B` |

## Diagram Index (15 Plates Covering 13 Topics)

| # | Diagram | Formats | Focus |
| --- | --- | --- | --- |
| 01 | **System Architecture — Presentation Overview** | [mmd](./01-system-architecture.mmd) · [drawio](./01-system-architecture.drawio) · [svg](./01-system-architecture.svg) · [png](./01-system-architecture.png) | Four roles connected through Next.js 16 App Router, domain engines, PostgreSQL & optional AI |
| 01B | **System Architecture — Detailed Engineering View** | [mmd](./01b-system-architecture-detailed.mmd) · [drawio](./01b-system-architecture-detailed.drawio) · [svg](./01b-system-architecture-detailed.svg) · [png](./01b-system-architecture-detailed.png) | Exact Next.js route groups, 33 API handlers, domain modules, Drizzle adapters & security headers |
| 02 | **Entity Relationship Diagram — Core Domain** | [mmd](./02-entity-relationship-diagram.mmd) · [drawio](./02-entity-relationship-diagram.drawio) · [svg](./02-entity-relationship-diagram.svg) · [png](./02-entity-relationship-diagram.png) | Simplified view of 14 central tables out of 34 normalized PostgreSQL tables (see 02B for full schema) |
| 02B | **Entity Relationship Diagram — Full 34-Table Schema** | [mmd](./02b-entity-relationship-full.mmd) · [drawio](./02b-entity-relationship-full.drawio) · [svg](./02b-entity-relationship-full.svg) · [png](./02b-entity-relationship-full.png) | Complete Drizzle ORM inventory grouped by domain (drizzle/0000_init_taana_schema.sql) |
| 03 | **Craft Passport Verification & Trust States** | [mmd](./03-craft-passport-verification.mmd) · [drawio](./03-craft-passport-verification.drawio) · [svg](./03-craft-passport-verification.svg) · [png](./03-craft-passport-verification.png) | Separating raw identifier lookup from evidence-backed trust states (never assumes authenticity) |
| 04 | **QR Provenance Verification Sequence** | [mmd](./04-qr-provenance-sequence.mmd) · [drawio](./04-qr-provenance-sequence.drawio) · [svg](./04-qr-provenance-sequence.svg) · [png](./04-qr-provenance-sequence.png) | Message-by-message execution across browser scanner, API handler, crypto verifier & PostgreSQL |
| 05 | **Artisan Onboarding & Listing Workflow** | [mmd](./05-artisan-onboarding.mmd) · [drawio](./05-artisan-onboarding.drawio) · [svg](./05-artisan-onboarding.svg) · [png](./05-artisan-onboarding.png) | Mobile Hindi/English journey from entry and capacity setup to self-declared Craft Passport & QR label |
| 06 | **Buyer Journey — Retail & Wholesale Export** | [mmd](./06-buyer-journey.mmd) · [drawio](./06-buyer-journey.drawio) · [svg](./06-buyer-journey.svg) · [png](./06-buyer-journey.png) | Discovery, provenance verification, shopping bag checkout (simulated ledger), or capacity-aware wholesale quote |
| 07 | **Deterministic Capacity Allocation Algorithm** | [mmd](./07-capacity-allocation-algorithm.mmd) · [drawio](./07-capacity-allocation-algorithm.drawio) · [svg](./07-capacity-allocation-algorithm.svg) · [png](./07-capacity-allocation-algorithm.png) | Exact zero-LLM arithmetic implemented in src/lib/capacity-engine.ts (tested across 7 unit cases) |
| 08 | **Distributed Order Fulfilment & Capacity Locking** | [mmd](./08-distributed-order-fulfilment.mmd) · [drawio](./08-distributed-order-fulfilment.drawio) · [svg](./08-distributed-order-fulfilment.svg) · [png](./08-distributed-order-fulfilment.png) | Preventing double-booking with conditional SQL updates and aggregating multi-workshop progress |
| 09 | **Physical Production & Append-Only Provenance Lifecycle** | [mmd](./09-production-lifecycle.mmd) · [drawio](./09-production-lifecycle.drawio) · [svg](./09-production-lifecycle.svg) · [png](./09-production-lifecycle.png) | 8-stage Lucknow Chikankari chain linked via SHA-256 hashes and HMAC-SHA256 signatures in PostgreSQL |
| 10 | **Order Lifecycle Finite State Machine (12 States)** | [mmd](./10-order-state-machine.mmd) · [drawio](./10-order-state-machine.drawio) · [svg](./10-order-state-machine.svg) · [png](./10-order-state-machine.png) | Exact transitions & role guards enforced in src/lib/order-lifecycle.ts and POST /api/orders/[id]/transition |
| 11 | **Gemini AI Integration & Guardrail Architecture** | [mmd](./11-gemini-ai-integration.mmd) · [drawio](./11-gemini-ai-integration.drawio) · [svg](./11-gemini-ai-integration.svg) · [png](./11-gemini-ai-integration.png) | Server-only @google/genai wrapper with Zod validation, 15s timeout & zero arithmetic authority |
| 12 | **Deployment Architecture — Connected, Demo & Static Preview** | [mmd](./12-deployment-architecture.mmd) · [drawio](./12-deployment-architecture.drawio) · [svg](./12-deployment-architecture.svg) · [png](./12-deployment-architecture.png) | Honest separation of production target (Vercel + Neon), local PGlite runtime & GitHub Pages showcase |
| 13 | **Data Privacy, Trust Boundaries & Access Control** | [mmd](./13-data-privacy-access-control.mmd) · [drawio](./13-data-privacy-access-control.drawio) · [svg](./13-data-privacy-access-control.svg) · [png](./13-data-privacy-access-control.png) | RBAC isolation, /demo non-ADMIN restriction, public vs private artisan fields & security headers |

## Regenerating All Artifacts

```bash
npm run diagrams
```
