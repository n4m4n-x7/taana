import crypto from "crypto";
import { addWeeks, format, startOfISOWeek, parseISO } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  auditLogs,
  capacityReservations,
  orderAllocations,
  workshopCapacity,
  workshops,
} from "@/db/schema";
import { canManageWorkshop, getSessionUser } from "@/lib/auth";

const RespondSchema = z.object({
  decision: z.enum(["ACCEPT", "COUNTER", "DECLINE"]),
  counterOfferPriceInr: z.number().positive().optional(),
  notes: z.string().max(400).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = RespondSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid response payload." }, { status: 400 });
  }

  const db = await getDb();
  try {
    const result = await db.transaction(async (tx) => {
      const [alloc] = await tx.select().from(orderAllocations).where(eq(orderAllocations.id, id)).limit(1);
      if (!alloc) throw new Error("NOT_FOUND");
      if (!canManageWorkshop(user, alloc.workshopId)) {
        throw new Error("FORBIDDEN");
      }
      if (!["PROPOSED", "PENDING_ACCEPTANCE", "COUNTERED"].includes(alloc.status)) {
        throw new Error(`ALREADY_HANDLED:${alloc.status}`);
      }

      if (parsed.data.decision === "DECLINE") {
        await tx
          .update(orderAllocations)
          .set({
            status: "DECLINED",
            counterOfferNotes: parsed.data.notes?.trim() || null,
            respondedByUserId: user.id,
            respondedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(orderAllocations.id, alloc.id));
        return { status: "DECLINED", reservedUnits: 0 };
      }

      if (parsed.data.decision === "COUNTER") {
        if (!parsed.data.counterOfferPriceInr) {
          throw new Error("COUNTER_PRICE_REQUIRED");
        }
        await tx
          .update(orderAllocations)
          .set({
            status: "COUNTERED",
            counterOfferPricePaise: Math.round(parsed.data.counterOfferPriceInr * 100),
            counterOfferNotes: parsed.data.notes?.trim() || null,
            respondedByUserId: user.id,
            respondedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(orderAllocations.id, alloc.id));
        return { status: "COUNTERED", reservedUnits: 0 };
      }

      // ACCEPT — Transactionally reserve workshop capacity week-by-week preventing double booking!
      const [workshop] = await tx.select().from(workshops).where(eq(workshops.id, alloc.workshopId)).limit(1);
      if (!workshop) throw new Error("NOT_FOUND");

      let remaining = alloc.allocatedUnits;
      let cursorMonday = startOfISOWeek(parseISO(alloc.windowStartDate));
      const endDate = parseISO(alloc.windowEndDate);
      let reservedTotal = 0;

      while (remaining > 0 && cursorMonday <= endDate) {
        const weekStart = format(cursorMonday, "yyyy-MM-dd");
        const [slot] = await tx
          .select()
          .from(workshopCapacity)
          .where(and(eq(workshopCapacity.workshopId, alloc.workshopId), eq(workshopCapacity.weekStart, weekStart)))
          .limit(1);

        const total = slot?.totalUnits ?? workshop.weeklyCapacityUnits;
        const committed = slot?.committedUnits ?? 0;
        const free = Math.max(0, total - committed);
        const take = Math.min(remaining, free);

        if (take > 0) {
          if (slot) {
            const updated = await tx
              .update(workshopCapacity)
              .set({
                committedUnits: sql`${workshopCapacity.committedUnits} + ${take}`,
                updatedAt: new Date(),
              })
              .where(
                sql`${workshopCapacity.id} = ${slot.id} AND ${workshopCapacity.committedUnits} + ${take} <= ${workshopCapacity.totalUnits}`
              )
              .returning({ id: workshopCapacity.id });

            if (updated.length === 0) {
              throw new Error("CAPACITY_CONFLICT");
            }
          } else {
            await tx.insert(workshopCapacity).values({
              id: `cap-${crypto.randomUUID()}`,
              workshopId: alloc.workshopId,
              weekStart,
              totalUnits: workshop.weeklyCapacityUnits,
              committedUnits: take,
              bufferDays: workshop.finishingBufferDays,
            });
          }

          await tx.insert(capacityReservations).values({
            id: `capres-${crypto.randomUUID()}`,
            allocationId: alloc.id,
            workshopId: alloc.workshopId,
            weekStart,
            reservedUnits: take,
            status: "ACTIVE",
          });

          remaining -= take;
          reservedTotal += take;
        }
        cursorMonday = addWeeks(cursorMonday, 1);
      }

      if (remaining > 0) {
        throw new Error(`INSUFFICIENT_CAPACITY:${remaining}`);
      }

      await tx
        .update(orderAllocations)
        .set({
          status: "ACCEPTED",
          inProductionUnits: alloc.allocatedUnits,
          respondedByUserId: user.id,
          respondedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(orderAllocations.id, alloc.id));

      await tx.insert(auditLogs).values({
        id: `aud-${crypto.randomUUID()}`,
        actorUserId: user.id,
        action: "ACCEPT_ALLOCATION_RESERVE_CAPACITY",
        entityType: "ORDER_ALLOCATION",
        entityId: alloc.id,
        metadata: { workshopId: alloc.workshopId, reservedUnits: reservedTotal },
      });

      return { status: "ACCEPTED", reservedUnits: reservedTotal };
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg === "NOT_FOUND") return NextResponse.json({ error: "Allocation not found." }, { status: 404 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    if (msg === "CAPACITY_CONFLICT") {
      return NextResponse.json({ error: "Capacity was booked concurrently. Refresh and retry." }, { status: 409 });
    }
    if (msg.startsWith("INSUFFICIENT_CAPACITY:")) {
      return NextResponse.json(
        { error: `Insufficient open capacity in window (${msg.split(":")[1]} units short). Adjust capacity or propose a later date.` },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
