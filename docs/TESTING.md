# Testing & Quality Assurance

## Automated Checks Executed in Build Sandbox

| Suite | Command | Result |
| --- | --- | --- |
| ESLint | `npm run lint` | Passed (0 errors; 20 expected `<img>` warnings) |
| TypeScript Strict | `npm run typecheck` | Passed (0 errors) |
| Vitest Unit & Concurrency | `npm run test:unit` | Passed (3 test files, 11/11 tests) |
| Production Build | `npm run build` | Passed (Next.js 16.5.3 Turbopack, all 75 routes) |
| Playwright E2E (Chrome) | `npm run test:e2e` | Passed (2 end-to-end flows, 0 console errors) |

## Covered Scenarios

- **Deterministic capacity engine (`tests/unit/capacity-engine.test.ts`):** exact capacity, excess demand, zero capacity, existing reservations, partial fulfilment, price-tier ranking, deadline/buffer conflicts, material/quality exclusion.
- **Provenance & lifecycle (`tests/unit/provenance-and-lifecycle.test.ts`):** SHA-256 hash-chain verification, tamper detection, order FSM transitions & role guards, Gemini unavailable fallback.
- **PostgreSQL concurrency (`tests/integration/capacity-concurrency.test.ts`):** two concurrent atomic bookings against 3 free units (exactly 1 succeeds) and cancellation capacity restoration.
- **End-to-end Playwright (`tests/e2e/taana.spec.ts`):** homepage desktop (1440px) & mobile (390px), Lucknow filter, product detail → Craft Passport hash verification, valid/revoked/unknown QR verification, English/Hindi switch, cooperative allocation run on `WHL-2026-0101`, artisan Hindi mobile workspace, Gemini unavailable manual fallback, cross-workshop `403` RBAC check on `PATCH /api/artisan/products/prod-noor`, and buyer distributed order reload persistence.

## Manual Verification Items Not Automated in Sandbox

- Live physical camera QR decoding (requires mobile device camera).
- Live connected Neon PostgreSQL & live Gemini API responses (credentials not present in build sandbox).
- Screen-reader walkthrough (NVDA/VoiceOver) and low-end Android device profiling.
