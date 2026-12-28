# Project Proposal — TAANA

**Hack Uttar Pradesh 2026 · Problem Statement 02 (ODOP & Cultural Heritage Tech)**
**Team QUAD · Centre for Advanced Studies, AKTU Lucknow**

## Vision

Connect Uttar Pradesh's household artisans and craft collectives directly to domestic and international buyers through **verifiable provenance**, **accessible Hindi-first mobile tooling**, and **capacity-aware wholesale distribution**.

## Core Capabilities

1. **Craft Passport:** Unique scannable identity (`LKO-CHK-2026-0042`) recording workshop origin, maker's consented public name, append-only production milestones, and separated trust tiers.
2. **Artisan Workspace:** Mobile-optimized Hindi/English interface for weekly capacity, product drafting (with optional Gemini assistance), proposal acceptance, stage logging, and printable QR labels.
3. **Capacity-Aware Wholesale Marketplace:** Deterministic scheduling algorithm that splits orders larger than one household workshop's capacity across eligible collectives without double booking.
4. **Supply Chain & Order Intelligence:** Explicit 12-stage order state machine, buyer-facing distributed progress bars, commercial invoice previews, and cooperative verification desk.

## Success Criteria for MVP

- End-to-end persistence in real PostgreSQL (embedded PGlite demo mode locally, Neon serverless PostgreSQL in connected mode).
- Zero fabricated authenticity claims or LLM arithmetic errors.
- Repeatable 150-second demonstration runnable offline without external credentials.
