import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { auditLogs, craftPassports, provenanceEvents } from "@/db/schema";
import { getSessionUser, hasRole } from "@/lib/auth";
import { computeEventIntegrity, GENESIS_EVENT_HASH } from "@/lib/provenance";

const RevokeSchema = z.object({
  reason: z.string().min(5).max(400),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ publicId: string }> }
) {
  const user = await getSessionUser();
  if (!hasRole(user, ["REVIEWER", "COOPERATIVE", "ADMIN"])) {
    return NextResponse.json({ error: "Only reviewers, cooperative managers, or administrators may revoke passports." }, { status: 403 });
  }

  const { publicId } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = RevokeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Provide a revocation reason." }, { status: 400 });

  const db = await getDb();
  const [passport] = await db
    .select()
    .from(craftPassports)
    .where(eq(craftPassports.publicId, publicId.trim().toUpperCase()))
    .limit(1);

  if (!passport) return NextResponse.json({ error: "Passport not found." }, { status: 404 });

  const [latest] = await db
    .select()
    .from(provenanceEvents)
    .where(eq(provenanceEvents.passportId, passport.id))
    .orderBy(desc(provenanceEvents.seq))
    .limit(1);

  const nextSeq = (latest?.seq ?? 0) + 1;
  const prevHash = latest?.eventHash ?? GENESIS_EVENT_HASH;
  const now = new Date();
  const issuerLabel = `${user!.name} (${user!.role})`;
  const { eventHash, hmacSignature } = computeEventIntegrity({
    passportPublicId: passport.publicId,
    seq: nextSeq,
    eventType: "REVOKED",
    titleEn: "Passport revoked",
    notes: parsed.data.reason.trim(),
    locationPublic: "Lucknow Review Desk",
    issuerLabel,
    evidenceReference: null,
    supersedesEventId: null,
    occurredAtIso: now.toISOString(),
    prevEventHash: prevHash,
  });

  await db.transaction(async (tx) => {
    await tx.insert(provenanceEvents).values({
      id: `${passport.id}-ev-rev-${crypto.randomBytes(3).toString("hex")}`,
      passportId: passport.id,
      seq: nextSeq,
      eventType: "REVOKED",
      titleEn: "Passport revoked",
      titleHi: "पासपोर्ट निरस्त किया गया",
      notes: parsed.data.reason.trim(),
      locationPublic: "Lucknow Review Desk",
      issuerUserId: user!.id,
      issuerLabel,
      evidenceReference: null,
      supersedesEventId: null,
      prevEventHash: prevHash,
      eventHash,
      hmacSignature,
      occurredAt: now,
    });

    await tx
      .update(craftPassports)
      .set({
        trustStatus: "REVOKED",
        isRevoked: true,
        revokedReason: parsed.data.reason.trim(),
        revokedAt: now,
        revokedByUserId: user!.id,
        currentChainHash: eventHash,
        updatedAt: now,
      })
      .where(eq(craftPassports.id, passport.id));

    await tx.insert(auditLogs).values({
      id: `aud-${crypto.randomUUID()}`,
      actorUserId: user!.id,
      action: "REVOKE_PASSPORT",
      entityType: "CRAFT_PASSPORT",
      entityId: passport.id,
      metadata: { reason: parsed.data.reason.trim() },
    });
  });

  return NextResponse.json({ ok: true, trustStatus: "REVOKED" });
}
