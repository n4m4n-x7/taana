# Deployment Guide

![Deployment Architecture](./diagrams/12-deployment-architecture.png)

## Vercel + Neon PostgreSQL (Proposed Production Path)

1. Push repository to GitHub (CI runs lint, typecheck, Vitest unit/concurrency tests, and production build via `.github/workflows/ci.yml`).
2. Provision a **Neon serverless PostgreSQL** database and copy:
   - Pooled connection string → `DATABASE_URL`
   - Direct non-pooled connection string → `DIRECT_DATABASE_URL`
3. Configure Vercel project (region `bom1` Mumbai is set in `vercel.json`):
   - `TAANA_MODE=connected`
   - `NEXT_PUBLIC_APP_URL=https://<your-domain>`
   - `DATABASE_URL=...`
   - `DIRECT_DATABASE_URL=...`
   - `AUTH_SECRET=<openssl rand -hex 32>`
   - `PROVENANCE_HMAC_SECRET=<openssl rand -hex 32>`
   - Optional: `GEMINI_API_KEY`, `GEMINI_MODEL`, `BLOB_READ_WRITE_TOKEN`
4. Run schema migrations and optional demo seed:
   ```bash
   DATABASE_URL=... npm run db:migrate
   DATABASE_URL=... npm run db:seed
   ```
5. Verify `/api/health` returns `{ status: "ok", mode: "connected" }`.

## Implemented Local Demo Environment

In this sandbox (and any zero-credential hackathon laptop), leave `DATABASE_URL` unset so TAANA runs explicitly in `demo` mode using embedded PostgreSQL (`@electric-sql/pglite`) persisted to `./.taana-data/pgdata`.
