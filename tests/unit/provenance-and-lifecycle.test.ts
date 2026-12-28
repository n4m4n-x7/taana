import { describe, expect, it } from "vitest";
import { computeEventIntegrity, GENESIS_EVENT_HASH, verifyEventChain } from "@/lib/provenance";
import { canTransitionOrder } from "@/lib/order-lifecycle";
import { generateListingDraft, interpretWholesaleRequest } from "@/lib/gemini";

describe("provenance hash-chain & HMAC integrity", () => {
  it("verifies an intact append-only event chain and rejects tampered records", () => {
    const t1 = new Date("2026-12-20T10:00:00.000Z");
    const t2 = new Date("2026-12-22T10:00:00.000Z");

    const ev1Int = computeEventIntegrity({
      passportPublicId: "LKO-CHK-2026-TEST",
      seq: 1,
      eventType: "FABRIC_RECEIVED",
      titleEn: "Cotton received",
      notes: "Batch logged",
      locationPublic: "Chowk, Lucknow",
      issuerLabel: "Nazaakat Collective",
      evidenceReference: "LOG-1",
      supersedesEventId: null,
      occurredAtIso: t1.toISOString(),
      prevEventHash: GENESIS_EVENT_HASH,
    });

    const ev2Int = computeEventIntegrity({
      passportPublicId: "LKO-CHK-2026-TEST",
      seq: 2,
      eventType: "EMBROIDERY_DONE",
      titleEn: "Hand embroidery completed",
      notes: "Bakhiya done",
      locationPublic: "Chowk, Lucknow",
      issuerLabel: "Nazaakat Collective",
      evidenceReference: "LOG-2",
      supersedesEventId: null,
      occurredAtIso: t2.toISOString(),
      prevEventHash: ev1Int.eventHash,
    });

    const events = [
      {
        id: "e1",
        seq: 1,
        eventType: "FABRIC_RECEIVED",
        titleEn: "Cotton received",
        notes: "Batch logged",
        locationPublic: "Chowk, Lucknow",
        issuerLabel: "Nazaakat Collective",
        evidenceReference: "LOG-1",
        supersedesEventId: null,
        occurredAt: t1,
        prevEventHash: GENESIS_EVENT_HASH,
        ...ev1Int,
      },
      {
        id: "e2",
        seq: 2,
        eventType: "EMBROIDERY_DONE",
        titleEn: "Hand embroidery completed",
        notes: "Bakhiya done",
        locationPublic: "Chowk, Lucknow",
        issuerLabel: "Nazaakat Collective",
        evidenceReference: "LOG-2",
        supersedesEventId: null,
        occurredAt: t2,
        prevEventHash: ev1Int.eventHash,
        ...ev2Int,
      },
    ];

    expect(verifyEventChain("LKO-CHK-2026-TEST", events).intact).toBe(true);

    const tampered = [...events];
    tampered[0] = { ...tampered[0], notes: "ALTERED NOTE" };
    const failed = verifyEventChain("LKO-CHK-2026-TEST", tampered);
    expect(failed.intact).toBe(false);
    expect(failed.brokenAtSeq).toBe(1);
  });
});

describe("order lifecycle state machine and RBAC", () => {
  it("blocks invalid stage skips and unauthorized roles", () => {
    expect(canTransitionOrder("REQUESTED", "DELIVERED", "BUYER").allowed).toBe(false);
    expect(canTransitionOrder("IN_PRODUCTION", "QUALITY_CHECK", "ARTISAN").allowed).toBe(true);
    expect(canTransitionOrder("IN_PRODUCTION", "CANCELLED", "BUYER").allowed).toBe(false);
    expect(canTransitionOrder("DISPATCHED", "CANCELLED", "ADMIN").allowed).toBe(false);
    expect(canTransitionOrder("REQUESTED", "CANCELLED", "BUYER").allowed).toBe(true);
  });
});

describe("gemini server wrapper graceful unavailability", () => {
  it("returns explicit unavailable state without throwing or fabricating when unconfigured", async () => {
    const oldKey = process.env.GEMINI_API_KEY;
    const oldModel = process.env.GEMINI_MODEL;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;

    const r1 = await generateListingDraft("सफेद सूती कुर्ता");
    const r2 = await interpretWholesaleRequest("I need 40 kurtas for London");

    expect(r1.status).toBe("unavailable");
    expect(r2.status).toBe("unavailable");

    if (oldKey) process.env.GEMINI_API_KEY = oldKey;
    if (oldModel) process.env.GEMINI_MODEL = oldModel;
  });
});
