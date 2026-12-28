# Contributing to TAANA

Thank you for contributing to TAANA (Hack Uttar Pradesh 2026 — Team QUAD).

## Development Workflow

1. Run `npm ci --legacy-peer-deps` and copy `.env.example` to `.env.local`.
2. Ensure changes pass `npm run lint`, `npm run typecheck`, `npm run test:unit`, and `npm run build`.
3. When editing `src/db/schema.ts`, generate a new Drizzle SQL migration with `npm run db:generate` and verify idempotent seeding with `npm run db:seed`.
4. Do not commit `.env*` secrets, real contact data, or `.taana-data/` runtime files.
5. Do not introduce hardcoded Gemini model identifiers or fake blockchain/GI certification claims.

## Updating Diagrams

Edit the Mermaid definitions in `scripts/render-diagrams.mjs` and run `npm run diagrams` to regenerate `.mmd`, `.svg`, and `.png` outputs together.
