import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { workshopCapacity, workshops } from "@/db/schema";
import { canManageWorkshop, getSessionUser } from "@/lib/auth";

const UpdateCapSchema = z.object({
  workshopId: z.string().min(1),
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  totalUnits: z.number().int().min(0).max(500),
  bufferDays: z.number().int().min(0).max(30).optional(),
  notes: z.string().max(200).optional(),
});

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const workshopId = req.nextUrl.searchParams.get("workshopId") ?? user.workshopIds[0];
  if (!workshopId || !canManageWorkshop(user, workshopId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopCapacity)
    .where(eq(workshopCapacity.workshopId, workshopId))
    .orderBy(asc(workshopCapacity.weekStart));
  return NextResponse.json({ capacity: rows });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = UpdateCapSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid capacity payload." }, { status: 400 });

  if (!canManageWorkshop(user, parsed.data.workshopId)) {
    return NextResponse.json({ error: "You cannot modify another workshop's capacity." }, { status: 403 });
  }

  const db = await getDb();
  const [existing] = await db
    .select()
    .from(workshopCapacity)
    .where(
      and(
        eq(workshopCapacity.workshopId, parsed.data.workshopId),
        eq(workshopCapacity.weekStart, parsed.data.weekStart)
      )
    )
    .limit(1);

  if (existing && parsed.data.totalUnits < existing.committedUnits) {
    return NextResponse.json(
      { error: `Cannot reduce capacity below ${existing.committedUnits} already committed pieces.` },
      { status: 409 }
    );
  }

  if (existing) {
    await db
      .update(workshopCapacity)
      .set({
        totalUnits: parsed.data.totalUnits,
        bufferDays: parsed.data.bufferDays ?? existing.bufferDays,
        notes: parsed.data.notes ?? existing.notes,
        updatedAt: new Date(),
      })
      .where(eq(workshopCapacity.id, existing.id));
  } else {
    const [ws] = await db.select().from(workshops).where(eq(workshops.id, parsed.data.workshopId)).limit(1);
    if (!ws) return NextResponse.json({ error: "Workshop not found." }, { status: 404 });
    await db.insert(workshopCapacity).values({
      id: `cap-${crypto.randomUUID()}`,
      workshopId: parsed.data.workshopId,
      weekStart: parsed.data.weekStart,
      totalUnits: parsed.data.totalUnits,
      committedUnits: 0,
      bufferDays: parsed.data.bufferDays ?? ws.finishingBufferDays,
      notes: parsed.data.notes ?? null,
    });
  }

  return NextResponse.json({ ok: true });
}
