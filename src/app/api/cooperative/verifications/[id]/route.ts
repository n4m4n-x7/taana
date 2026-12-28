import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { auditLogs, craftPassports, provenanceEvents, verificationRequests } from "@/db/schema";
import { getSessionUser, hasRole } from "@/lib/auth";
import { computeEventIntegrity, GENESIS_EVENT_HASH } from "@/lib/provenance";

const DecisionSchema = z.object({
  decision: z.enum(["APPROVED", "CHANGES_REQUESTED", "REJECTED"]),
  reviewerNotes: z.string().min(3).max(500),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!hasRole(user, ["COOPERATIVE", "REVIEWER", "ADMIN"])) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = DecisionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Provide a decision and reviewer notes." }, { status: 400 });

  const db = await getDb();
  const [vr] = await db.select().from(verificationRequests).where(eq(verificationRequests.id, id)).limit(1);
  if (!vr) return NextResponse.json({ error: "Verification request not found." }, { status: 404 });

  const nextTrust =
    parsed.data.decision === "APPROVED"
      ? user!.role === "COOPERATIVE"
        ? "COOPERATIVE_REVIEWED"
        : vr.targetTrustStatus
      : parsed.data.decision === "CHANGES_REQUESTED"
        ? "UNDER_REVIEW"
        : "SELF_DECLARED";

  await db.transaction(async (tx) => {
    await tx
      .update(verificationRequests)
      .set({
        status: parsed.data.decision,
        reviewerUserId: user!.id,
        reviewerNotes: parsed.data.reviewerNotes.trim(),
        resolvedAt: new Date(),
      })
      .where(eq(verificationRequests.id, vr.id));

    const [passport] = await tx.select().from(craftPassports).where(eq(craftPassports.id, vr.passportId)).limit(1);
    if (passport && !passport.isRevoked) {
      const [latest] = await tx
        .select()
        .from(provenanceEvents)
        .where(eq(provenanceEvents.passportId, passport.id))
        .orderBy(desc(provenanceEvents.seq))
        .limit(1);

      const nextSeq = (latest?.seq ?? 0) + 1;
      const prevHash = latest?.eventHash ?? GENESIS_EVENT_HASH;
      const now = new Date();
      const issuerLabel = `${user!.name} (${user!.role})`;
      const titleEn =
        parsed.data.decision === "APPROVED"
          ? `Verification upgraded to ${nextTrust.replace(/_/g, " ").toLowerCase()}`
          : `Verification review: ${parsed.data.decision.replace(/_/g, " ").toLowerCase()}`;

      const { eventHash, hmacSignature } = computeEventIntegrity({
        passportPublicId: passport.publicId,
        seq: nextSeq,
        eventType: "STATUS_CHANGE",
        titleEn,
        notes: parsed.data.reviewerNotes.trim(),
        locationPublic: "Awadh Review Desk",
        issuerLabel,
        evidenceReference: `VR-${vr.id}`,
        supersedesEventId: null,
        occurredAtIso: now.toISOString(),
        prevEventHash: prevHash,
      });

      await tx.insert(provenanceEvents).values({
        id: `ev-${crypto.randomUUID()}`,
        passportId: passport.id,
        seq: nextSeq,
        eventType: "STATUS_CHANGE",
        titleEn,
        titleHi: "सत्यापन स्थिति अद्यतन",
        notes: parsed.data.reviewerNotes.trim(),
        locationPublic: "Awadh Review Desk",
        issuerUserId: user!.id,
        issuerLabel,
        evidenceReference: `VR-${vr.id}`,
        prevEventHash: prevHash,
        eventHash,
        hmacSignature,
        occurredAt: now,
      });

      await tx
        .update(craftPassports)
        .set({
          trustStatus: nextTrust,
          currentChainHash: eventHash,
          updatedAt: now,
        })
        .where(eq(craftPassports.id, passport.id));
    }

    await tx.insert(auditLogs).values({
      id: `aud-${crypto.randomUUID()}`,
      actorUserId: user!.id,
      action: "RESOLVE_VERIFICATION_REQUEST",
      entityType: "VERIFICATION_REQUEST",
      entityId: vr.id,
      metadata: { decision: parsed.data.decision, nextTrust },
    });
  });

  return NextResponse.json({ ok: true, trustStatus: nextTrust });
}
