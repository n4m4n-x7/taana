# TAANA Architecture & Workflow Diagrams

All diagrams are generated directly from editable Mermaid sources (`.mmd`) into crisp `.svg` and high-resolution `.png` files matching the TAANA visual palette.

## High-Level System Architecture

Shows how public buyers, Hindi/English artisans, cooperative managers, and reviewers interact with Next.js App Router pages and 33 server-side API routes backed by PostgreSQL (Neon or local embedded PGlite in demo mode) and optional Gemini AI.

- Source: [`01-system-architecture.mmd`](./01-system-architecture.mmd) · Vector: [`01-system-architecture.svg`](./01-system-architecture.svg) · Image: [`01-system-architecture.png`](./01-system-architecture.png)

![High-Level System Architecture](./01-system-architecture.png)

## Database Entity Relationship Diagram

Core normalized PostgreSQL schema managed with Drizzle ORM (34 total tables including accounts, sessions, audit logs, notifications, wishlists, and payments).

- Source: [`02-database-erd.mmd`](./02-database-erd.mmd) · Vector: [`02-database-erd.svg`](./02-database-erd.svg) · Image: [`02-database-erd.png`](./02-database-erd.png)

![Database Entity Relationship Diagram](./02-database-erd.png)

## Product Passport Verification Sequence

Traces QR scanning or manual ID lookup through the server API, ensuring private maker details are never exposed and trust states remain distinct from a raw database match.

- Source: [`03-passport-verification-sequence.mmd`](./03-passport-verification-sequence.mmd) · Vector: [`03-passport-verification-sequence.svg`](./03-passport-verification-sequence.svg) · Image: [`03-passport-verification-sequence.png`](./03-passport-verification-sequence.png)

![Product Passport Verification Sequence](./03-passport-verification-sequence.png)

## Artisan Onboarding & Listing Workflow

How a Lucknow artisan uses the mobile Hindi interface to register, set weekly capacity, optionally draft listings via Gemini, approve fields manually, and issue a self-declared Craft Passport.

- Source: [`04-artisan-onboarding-workflow.mmd`](./04-artisan-onboarding-workflow.mmd) · Vector: [`04-artisan-onboarding-workflow.svg`](./04-artisan-onboarding-workflow.svg) · Image: [`04-artisan-onboarding-workflow.png`](./04-artisan-onboarding-workflow.png)

![Artisan Onboarding & Listing Workflow](./04-artisan-onboarding-workflow.png)

## Buyer Purchasing Journey

End-to-end domestic and international retail flow from district discovery through Craft Passport inspection, persistent shopping bag, simulated checkout, and invoice preview.

- Source: [`05-buyer-purchasing-journey.mmd`](./05-buyer-purchasing-journey.mmd) · Vector: [`05-buyer-purchasing-journey.svg`](./05-buyer-purchasing-journey.svg) · Image: [`05-buyer-purchasing-journey.png`](./05-buyer-purchasing-journey.png)

![Buyer Purchasing Journey](./05-buyer-purchasing-journey.png)

## Deterministic Wholesale Allocation Algorithm

Executes strictly in TypeScript without LLM arithmetic: filters workshops by craft, district, material, quality tier, and budget, computes net capacity after commitments and buffers, and returns either a feasible plan or shortfall with earliest feasible date.

- Source: [`06-wholesale-allocation-algorithm.mmd`](./06-wholesale-allocation-algorithm.mmd) · Vector: [`06-wholesale-allocation-algorithm.svg`](./06-wholesale-allocation-algorithm.svg) · Image: [`06-wholesale-allocation-algorithm.png`](./06-wholesale-allocation-algorithm.png)

![Deterministic Wholesale Allocation Algorithm](./06-wholesale-allocation-algorithm.png)

## Distributed Order Fulfilment Sequence

Shows how a single 60-piece London boutique order is allocated, accepted individually by workshops with atomic capacity reservations, progressed in Hindi, and aggregated live for the buyer.

- Source: [`07-distributed-order-fulfilment.mmd`](./07-distributed-order-fulfilment.mmd) · Vector: [`07-distributed-order-fulfilment.svg`](./07-distributed-order-fulfilment.svg) · Image: [`07-distributed-order-fulfilment.png`](./07-distributed-order-fulfilment.png)

![Distributed Order Fulfilment Sequence](./07-distributed-order-fulfilment.png)

## Chikankari Supply-Chain Lifecycle

Physical workshop stages recorded as append-only Craft Passport provenance events for the flagship Lucknow Chikankari collection.

- Source: [`08-supply-chain-lifecycle.mmd`](./08-supply-chain-lifecycle.mmd) · Vector: [`08-supply-chain-lifecycle.svg`](./08-supply-chain-lifecycle.svg) · Image: [`08-supply-chain-lifecycle.png`](./08-supply-chain-lifecycle.png)

![Chikankari Supply-Chain Lifecycle](./08-supply-chain-lifecycle.png)

## Order State Machine

Explicit transitions enforced server-side in src/lib/order-lifecycle.ts. Cancellation before dispatch atomically restores reserved workshop capacity.

- Source: [`09-order-state-machine.mmd`](./09-order-state-machine.mmd) · Vector: [`09-order-state-machine.svg`](./09-order-state-machine.svg) · Image: [`09-order-state-machine.png`](./09-order-state-machine.png)

![Order State Machine](./09-order-state-machine.png)

## Deployment & Mode Architecture

Clearly distinguishes the implemented local demonstration runtime (embedded PGlite + local uploads) from the proposed production deployment on Vercel (bom1), Neon PostgreSQL, and Blob storage.

- Source: [`10-deployment-architecture.mmd`](./10-deployment-architecture.mmd) · Vector: [`10-deployment-architecture.svg`](./10-deployment-architecture.svg) · Image: [`10-deployment-architecture.png`](./10-deployment-architecture.png)

![Deployment & Mode Architecture](./10-deployment-architecture.png)

## Security & Trust Boundaries

Illustrates strict server-side separation between public Craft Passport fields, private artisan/profile PII, role-scoped workspace APIs, and isolated demo accounts.

- Source: [`11-security-trust-boundaries.mmd`](./11-security-trust-boundaries.mmd) · Vector: [`11-security-trust-boundaries.svg`](./11-security-trust-boundaries.svg) · Image: [`11-security-trust-boundaries.png`](./11-security-trust-boundaries.png)

![Security & Trust Boundaries](./11-security-trust-boundaries.png)

## Gemini AI Integration Workflow

Server-only @google/genai pipeline reading GEMINI_MODEL from environment, validating JSON strictly with Zod, enforcing anti-fabrication rules, and returning explicit unavailable states without breaking manual flows.

- Source: [`12-gemini-integration-workflow.mmd`](./12-gemini-integration-workflow.mmd) · Vector: [`12-gemini-integration-workflow.svg`](./12-gemini-integration-workflow.svg) · Image: [`12-gemini-integration-workflow.png`](./12-gemini-integration-workflow.png)

![Gemini AI Integration Workflow](./12-gemini-integration-workflow.png)
