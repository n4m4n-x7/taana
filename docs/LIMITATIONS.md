# Current Limitations (Honest Disclosure)

1. **Demonstration dataset:** All artisans, workshops, buyers, orders, and pricing records in the seed database are fictional demonstration records.
2. **Illustrative imagery:** 12 raster craft photographs were AI-generated in a cohesive editorial style for this prototype; 3 district plates (Kannauj, Saharanpur, Gorakhpur) are bespoke vector illustrations. None depict actual registered makers.
3. **Database mode in sandbox:** `DATABASE_URL` is unset in the build sandbox, so automated tests and screenshots ran against embedded local PostgreSQL (`@electric-sql/pglite`). Connected Neon serverless PostgreSQL mode is implemented and documented, but live Neon testing requires credentials.
4. **No blockchain:** Provenance integrity uses SHA-256 hash chaining and HMAC-SHA256 inside PostgreSQL — server-attested, not decentralized or immutable against a hostile database superuser.
5. **Physical counterfeiting limit:** A valid QR code can still be photocopied onto a fake garment. Suspicious scan reporting and revocation mitigate reuse, while physical security tags remain future pilot work.
6. **Simulated payments & indicative FX/shipping:** Checkout uses a demo ledger (zero real charges). Currency conversions (`INR/GBP/USD/EUR`) and export shipping/duties use fixed indicative multipliers rather than live FX or carrier APIs.
7. **Gemini AI unconfigured in sandbox:** `GEMINI_API_KEY` and `GEMINI_MODEL` were not supplied in this build environment, so live Gemini API completions were not executed; explicit `503` unavailable responses and manual fallback UI paths were verified.
8. **ODOP portal direct browse blocked:** `odopup.in` returned unreachable in the sandbox browser tool; district craft associations were cross-referenced via published ODOP/DIEP reports and GI registry listings.
