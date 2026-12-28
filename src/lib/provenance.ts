import { createHash, createHmac, timingSafeEqual } from "crypto";
import { getProvenanceHmacSecret } from "./config";

export const GENESIS_EVENT_HASH = "0".repeat(64);

export type TrustStatus =
  | "SELF_DECLARED"
  | "COOPERATIVE_REVIEWED"
  | "INDEPENDENTLY_VERIFIED"
  | "UNDER_REVIEW"
  | "REVOKED";

export interface TrustStatusMeta {
  code: TrustStatus;
  labelEn: string;
  labelHi: string;
  shortEn: string;
  descriptionEn: string;
  badgeTone: "neutral" | "info" | "verified" | "warning" | "revoked";
}

export const TRUST_STATUS_META: Record<TrustStatus, TrustStatusMeta> = {
  SELF_DECLARED: {
    code: "SELF_DECLARED",
    labelEn: "Self-declared by artisan workshop",
    labelHi: "कारीगर कार्यशाला द्वारा स्व-घोषित",
    shortEn: "Self-declared",
    descriptionEn:
      "Recorded directly by the issuing workshop. Helpful for origin transparency, but not independently audited.",
    badgeTone: "neutral",
  },
  COOPERATIVE_REVIEWED: {
    code: "COOPERATIVE_REVIEWED",
    labelEn: "Cooperative reviewed",
    labelHi: "सहकारी समिति द्वारा समीक्षित",
    shortEn: "Cooperative reviewed",
    descriptionEn:
      "Production notes and maker records were reviewed by a cooperative manager. Distinct from independent or statutory GI certification.",
    badgeTone: "info",
  },
  INDEPENDENTLY_VERIFIED: {
    code: "INDEPENDENTLY_VERIFIED",
    labelEn: "Independently verified (demo record)",
    labelHi: "स्वतंत्र रूप से सत्यापित (डेमो रिकॉर्ड)",
    shortEn: "Independently verified",
    descriptionEn:
      "Checked against physical batch records and evidence files by an external reviewer in this demonstration.",
    badgeTone: "verified",
  },
  UNDER_REVIEW: {
    code: "UNDER_REVIEW",
    labelEn: "Under review",
    labelHi: "समीक्षाधीन",
    shortEn: "Under review",
    descriptionEn:
      "An authenticity question or verification update is currently being examined. Treat provenance claims cautiously until resolved.",
    badgeTone: "warning",
  },
  REVOKED: {
    code: "REVOKED",
    labelEn: "Revoked identifier",
    labelHi: "निरस्त पहचानकर्ता",
    shortEn: "Revoked",
    descriptionEn:
      "This passport has been revoked by its issuer or a reviewer. Do not rely on this label as proof of origin.",
    badgeTone: "revoked",
  },
};

export interface ProvenanceEventPayload {
  passportPublicId: string;
  seq: number;
  eventType: string;
  titleEn: string;
  notes: string;
  locationPublic: string;
  issuerLabel: string;
  evidenceReference: string | null;
  supersedesEventId: string | null;
  occurredAtIso: string;
  prevEventHash: string;
}

/**
 * Deterministic canonical JSON payload string for SHA-256 hash chaining
 * and HMAC-SHA256 integrity signing (Node.js built-in crypto).
 *
 * NOTE: This is a tamper-evident hash chain stored in PostgreSQL — NOT a public blockchain.
 */
export function canonicalEventString(payload: ProvenanceEventPayload): string {
  return JSON.stringify({
    passportPublicId: payload.passportPublicId,
    seq: payload.seq,
    eventType: payload.eventType,
    titleEn: payload.titleEn,
    notes: payload.notes,
    locationPublic: payload.locationPublic,
    issuerLabel: payload.issuerLabel,
    evidenceReference: payload.evidenceReference ?? "",
    supersedesEventId: payload.supersedesEventId ?? "",
    occurredAtIso: payload.occurredAtIso,
    prevEventHash: payload.prevEventHash,
  });
}

export function computeEventIntegrity(payload: ProvenanceEventPayload): {
  eventHash: string;
  hmacSignature: string;
} {
  const canonical = canonicalEventString(payload);
  const eventHash = createHash("sha256").update(canonical, "utf8").digest("hex");
  const hmacSignature = createHmac("sha256", getProvenanceHmacSecret())
    .update(eventHash, "utf8")
    .digest("hex");
  return { eventHash, hmacSignature };
}

export function verifyEventChain(
  passportPublicId: string,
  events: Array<{
    id: string;
    seq: number;
    eventType: string;
    titleEn: string;
    notes: string;
    locationPublic: string;
    issuerLabel: string;
    evidenceReference: string | null;
    supersedesEventId: string | null;
    occurredAt: Date | string;
    prevEventHash: string;
    eventHash: string;
    hmacSignature: string;
  }>
): {
  intact: boolean;
  checkedCount: number;
  brokenAtSeq: number | null;
  headHash: string;
  reason?: string;
} {
  const sorted = [...events].sort((a, b) => a.seq - b.seq);
  let expectedPrev = GENESIS_EVENT_HASH;
  const secret = getProvenanceHmacSecret();

  for (const ev of sorted) {
    if (ev.prevEventHash !== expectedPrev) {
      return {
        intact: false,
        checkedCount: sorted.length,
        brokenAtSeq: ev.seq,
        headHash: expectedPrev,
        reason: `Hash link mismatch at event #${ev.seq}.`,
      };
    }

    const occurredIso =
      typeof ev.occurredAt === "string" ? new Date(ev.occurredAt).toISOString() : ev.occurredAt.toISOString();

    const canonical = canonicalEventString({
      passportPublicId,
      seq: ev.seq,
      eventType: ev.eventType,
      titleEn: ev.titleEn,
      notes: ev.notes,
      locationPublic: ev.locationPublic,
      issuerLabel: ev.issuerLabel,
      evidenceReference: ev.evidenceReference,
      supersedesEventId: ev.supersedesEventId,
      occurredAtIso: occurredIso,
      prevEventHash: ev.prevEventHash,
    });

    const recomputedHash = createHash("sha256").update(canonical, "utf8").digest("hex");
    if (recomputedHash !== ev.eventHash) {
      return {
        intact: false,
        checkedCount: sorted.length,
        brokenAtSeq: ev.seq,
        headHash: expectedPrev,
        reason: `Event payload hash mismatch at event #${ev.seq}.`,
      };
    }

    const recomputedSig = createHmac("sha256", secret).update(recomputedHash, "utf8").digest("hex");
    const sigA = Buffer.from(recomputedSig, "hex");
    const sigB = Buffer.from(ev.hmacSignature, "hex");
    if (sigA.length !== sigB.length || !timingSafeEqual(sigA, sigB)) {
      return {
        intact: false,
        checkedCount: sorted.length,
        brokenAtSeq: ev.seq,
        headHash: expectedPrev,
        reason: `HMAC signature check failed at event #${ev.seq} (secret mismatch or altered record).`,
      };
    }

    expectedPrev = ev.eventHash;
  }

  return {
    intact: true,
    checkedCount: sorted.length,
    brokenAtSeq: null,
    headHash: expectedPrev,
  };
}
