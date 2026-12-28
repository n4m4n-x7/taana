# Craft Passport & Provenance Integrity

![Craft Passport Verification & Trust States](./diagrams/03-craft-passport-verification.png)

![QR Provenance Verification Sequence](./diagrams/04-qr-provenance-sequence.png)

## Honest Trust Model

A successful QR lookup **never** claims authenticity automatically. TAANA separates six states:

- `SELF_DECLARED` — Logged by the issuing workshop directly.
- `COOPERATIVE_REVIEWED` — Reviewed by a cooperative manager against batch records.
- `INDEPENDENTLY_VERIFIED` — Checked by an external reviewer in this demonstration.
- `UNDER_REVIEW` — Open authenticity or evidence question.
- `REVOKED` — Deactivated identifier; displays red warning banner.
- `UNKNOWN` — No database record matches the scanned code.

## Cryptographic Integrity (Not Blockchain)

Source: [`src/lib/provenance.ts`](../src/lib/provenance.ts)

Each event in `provenance_events` links sequentially via `prev_event_hash`:
- `event_hash = SHA-256(canonicalEventJson)`
- `hmac_signature = HMAC-SHA256(PROVENANCE_HMAC_SECRET, event_hash)`

Corrections append a new row referencing `supersedes_event_id`, preserving original records intact. Every public lookup runs `verifyEventChain()` to confirm zero in-place tampering. TAANA explicitly documents that this is a server-attested tamper-evident PostgreSQL ledger — **not** a decentralized public blockchain.

## Privacy Guarantees

Public passport pages and `/api/verify` omit private emails, phone numbers, street addresses, and KYC files, displaying only consented public maker names and district localities (e.g., `Chowk, Lucknow`).
