import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { auditLogs, craftPassports, provenanceEvents } from "@/db/schema";
import { canManageWorkshop, getSessionUser } from "@/lib/auth";
import { computeEventIntegrity, GENESIS_EVENT_HASH } from "@/lib/provenance";

const EventSchema = z.object({
  eventType: z.enum([
    "FABRIC_RECEIVED",
    "BLOCK_PRINTED",
    "EMBROIDERY_DONE",
    "WASH_FINISH",
    "QUALITY_CHECK",
    "WORKSHOP_VERIFIED",
    "PACKED",
    "DISPATCHED",
    "CORRECTION",
  ]),
  titleEn: z.string().min(3).max(120),
  titleHi: z.string().min(2).max(120).optional(),
  notes: z.string().min(3).max(500),
  locationPublic: z.string().min(2).max(120),
  evidenceReference: z.string().max(120).optional().nullable(),
  supersedesEventId: z.string().max(120).optional().nullable(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ publicId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { publicId } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = EventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid event payload." }, { status: 400 });
  }

  const db = await getDb();
  const [passport] = await db
    .select()
    .from(craftPassports)
    .where(eq(craftPassports.publicId, publicId.trim().toUpperCase()))
    .limit(1);

  if (!passport) return NextResponse.json({ error: "Passport not found." }, { status: 404 });
  if (!canManageWorkshop(user, passport.workshopId) && user.role !== "REVIEWER") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const [latest] = await db
    .select()
    .from(provenanceEvents)
    .where(eq(provenanceEvents.passportId, passport.id))
    .orderBy(desc(provenanceEvents.seq))
    .limit(1);

  const nextSeq = (latest?.seq ?? 0) + 1;
  const prevHash = latest?.eventHash ?? GENESIS_EVENT_HASH;
  const occurredAt = new Date();
  const issuerLabel = user.role === "REVIEWER" ? `${user.name} (Reviewer)` : user.name;

  const { eventHash, hmacSignature } = computeEventIntegrity({
    passportPublicId: passport.publicId,
    seq: nextSeq,
    eventType: parsed.data.eventType,
    titleEn: parsed.data.titleEn.trim(),
    notes: parsed.data.notes.trim(),
    locationPublic: parsed.data.locationPublic.trim(),
    issuerLabel,
    evidenceReference: parsed.data.evidenceReference ?? null,
    supersedesEventId: parsed.data.supersedesEventId ?? null,
    occurredAtIso: occurredAt.toISOString(),
    prevEventHash: prevHash,
  });

  const eventId = `${passport.id}-ev-${nextSeq}-${crypto.randomBytes(3).toString("hex")}`;

  await db.transaction(async (tx) => {
    await tx.insert(provenanceEvents).values({
      id: eventId,
      passportId: passport.id,
      seq: nextSeq,
      eventType: parsed.data.eventType,
      titleEn: parsed.data.titleEn.trim(),
      titleHi: parsed.data.titleHi?.trim() || parsed.data.titleEn.trim(),
      notes: parsed.data.notes.trim(),
      locationPublic: parsed.data.locationPublic.trim(),
      issuerUserId: user.id,
      issuerLabel,
      evidenceReference: parsed.data.evidenceReference ?? null,
      supersedesEventId: parsed.data.supersedesEventId ?? null,
      prevEventHash: prevHash,
      eventHash,
      hmacSignature,
      occurredAt,
    });

    await tx
      .update(craftPassports)
      .set({ currentChainHash: eventHash, updatedAt: new Date() })
      .where(eq(craftPassports.id, passport.id));

    await tx.insert(auditLogs).values({
      id: `aud-${crypto.randomUUID()}`,
      actorUserId: user.id,
      action: "APPEND_PROVENANCE_EVENT",
      entityType: "CRAFT_PASSPORT",
      entityId: passport.id,
      metadata: { seq: nextSeq, eventType: parsed.data.eventType, supersedesEventId: parsed.data.supersedesEventId ?? null },
    });
  });

  return NextResponse.json({ ok: true, id: eventId, seq: nextSeq, eventHash }, { status: 201 });
}
