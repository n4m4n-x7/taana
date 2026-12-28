# Database Architecture

![Entity Relationship Diagram — Core Domain](./diagrams/02-entity-relationship-diagram.png)

See also the [Full 34-Table Schema ERD (02B)](./diagrams/02b-entity-relationship-full.png) and editable [`.drawio`](./diagrams/02b-entity-relationship-full.drawio) / [`.mmd`](./diagrams/02b-entity-relationship-full.mmd) sources.

## Overview

TAANA uses a normalized relational **PostgreSQL** schema managed with **Drizzle ORM** (`src/db/schema.ts`), producing version-controlled SQL migrations inside `drizzle/0000_init_taana_schema.sql`.

**Total tables:** 34

### Table Groups
- **Identity & Access:** `roles`, `users`, `accounts`, `sessions`, `profiles`
- **Geography & Craft Makers:** `districts`, `crafts`, `workshops`, `workshop_members`, `artisans`
- **Catalogue:** `products`, `product_images`, `product_variants`, `product_instances`
- **Craft Passport & Provenance:** `craft_passports`, `provenance_events`, `evidence_files`, `verification_requests`, `qr_scan_events`
- **Wholesale & Capacity:** `workshop_capacity`, `wholesale_requests`, `quotes`, `quote_items`
- **Orders & Supply Chain:** `orders`, `order_items`, `order_allocations`, `capacity_reservations`, `production_updates`, `payments`, `shipments`
- **Engagement & Audit:** `wishlists`, `cart_items`, `notifications`, `audit_logs`

## Key Integrity Constraints

- **Non-negative inventory & capacity checks:** `stock_qty >= 0`, `weekly_capacity_units >= 0`, `total_units >= 0`, `committed_units >= 0`.
- **Minor-unit monetary fields:** Unit prices stored in integer `paise`; line totals/subtotals in `bigint({ mode: "number" })`.
- **Unique constraints:** Slugs, SKUs, passport `public_id`, user emails, `workshop_capacity (workshop_id, week_start)`, `provenance_events (passport_id, seq)`.
- **Transactions:** Checkout stock deduction, allocation proposal publishing, capacity reservation acceptance (with atomic `WHERE committed_units + take <= total_units`), order cancellation capacity restoration, and provenance event appending all execute inside `db.transaction(...)`.

## Neon Serverless Configuration

Use Neon's pooled TLS endpoint for `DATABASE_URL` in production serverless environments, and `DIRECT_DATABASE_URL` for `npm run db:migrate` (`drizzle-kit` / `src/db/migrate.ts`).
