import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  auditLogs,
  capacityReservations,
  orderAllocations,
  orders,
  productionUpdates,
  shipments,
  workshopCapacity,
} from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { canTransitionOrder, type OrderStatus } from "@/lib/order-lifecycle";

const TransitionSchema = z.object({
  newStage: z.enum([
    "DRAFT",
    "REQUESTED",
    "UNDER_REVIEW",
    "QUOTED",
    "ACCEPTED",
    "IN_PRODUCTION",
    "QUALITY_CHECK",
    "PACKED",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
    "DISPUTED",
  ]),
  notes: z.string().min(2).max(500),
  allocationId: z.string().optional(),
  unitsCompletedDelta: z.number().int().min(0).max(500).optional(),
  qualityReviewUnits: z.number().int().min(0).max(500).optional(),
  inProductionUnits: z.number().int().min(0).max(500).optional(),
  trackingNumber: z.string().max(80).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = TransitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid transition request." }, { status: 400 });
  }

  const db = await getDb();
  try {
    const result = await db.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id)).limit(1);
      if (!order) throw new Error("NOT_FOUND");

      const allocs = await tx.select().from(orderAllocations).where(eq(orderAllocations.orderId, order.id));
      const isBuyerOwner = order.buyerUserId === user.id;
      const isArtisanMember = allocs.some((a) => user.workshopIds.includes(a.workshopId));
      const isPrivileged = user.role === "COOPERATIVE" || user.role === "ADMIN" || user.role === "REVIEWER";

      if (!isBuyerOwner && !isArtisanMember && !isPrivileged) {
        throw new Error("FORBIDDEN");
      }

      const check = canTransitionOrder(order.status as OrderStatus, parsed.data.newStage, user.role);
      if (!check.allowed) {
        throw new Error(`INVALID_TRANSITION:${check.reason}`);
      }

      await tx
        .update(orders)
        .set({ status: parsed.data.newStage, updatedAt: new Date() })
        .where(eq(orders.id, order.id));

      // If artisan updated their specific allocation counts, persist them cleanly
      if (parsed.data.allocationId) {
        const targetAlloc = allocs.find((a) => a.id === parsed.data.allocationId);
        if (targetAlloc && (isPrivileged || user.workshopIds.includes(targetAlloc.workshopId))) {
          const nextCompleted = Math.min(
            targetAlloc.allocatedUnits,
            targetAlloc.completedUnits + (parsed.data.unitsCompletedDelta ?? 0)
          );
          const nextQuality =
            parsed.data.qualityReviewUnits ?? targetAlloc.qualityReviewUnits;
          const nextInProd =
            parsed.data.inProductionUnits ??
            Math.max(0, targetAlloc.allocatedUnits - nextCompleted - nextQuality);

          await tx
            .update(orderAllocations)
            .set({
              completedUnits: nextCompleted,
              qualityReviewUnits: Math.min(targetAlloc.allocatedUnits, nextQuality),
              inProductionUnits: Math.min(targetAlloc.allocatedUnits, nextInProd),
              status:
                parsed.data.newStage === "QUALITY_CHECK"
                  ? "QUALITY_CHECK"
                  : parsed.data.newStage === "DISPATCHED" || parsed.data.newStage === "DELIVERED" || parsed.data.newStage === "PACKED"
                    ? "COMPLETED"
                    : "IN_PRODUCTION",
              updatedAt: new Date(),
            })
            .where(eq(orderAllocations.id, targetAlloc.id));
        }
      }

      // Restore capacity transactionally on CANCELLED
      let restoredUnits = 0;
      if (parsed.data.newStage === "CANCELLED") {
        for (const a of allocs) {
          const reservations = await tx
            .select()
            .from(capacityReservations)
            .where(and(eq(capacityReservations.allocationId, a.id), eq(capacityReservations.status, "ACTIVE")));

          for (const res of reservations) {
            await tx
              .update(workshopCapacity)
              .set({
                committedUnits: sql`GREATEST(0, ${workshopCapacity.committedUnits} - ${res.reservedUnits})`,
                updatedAt: new Date(),
              })
              .where(
                and(
                  eq(workshopCapacity.workshopId, res.workshopId),
                  eq(workshopCapacity.weekStart, res.weekStart)
                )
              );

            await tx
              .update(capacityReservations)
              .set({ status: "RELEASED", releasedAt: new Date() })
              .where(eq(capacityReservations.id, res.id));
            restoredUnits += res.reservedUnits;
          }

          await tx
            .update(orderAllocations)
            .set({ status: "CANCELLED", updatedAt: new Date() })
            .where(eq(orderAllocations.id, a.id));
        }
      }

      if (parsed.data.newStage === "DISPATCHED" || parsed.data.newStage === "DELIVERED") {
        await tx
          .update(shipments)
          .set({
            status: parsed.data.newStage === "DELIVERED" ? "DELIVERED" : "IN_TRANSIT",
            trackingNumber: parsed.data.trackingNumber || `TRK-${order.orderNumber}`,
            dispatchedAt: parsed.data.newStage === "DISPATCHED" ? new Date() : undefined,
            deliveredAt: parsed.data.newStage === "DELIVERED" ? new Date() : undefined,
            updatedAt: new Date(),
          })
          .where(eq(shipments.orderId, order.id));
      }

      await tx.insert(productionUpdates).values({
        id: `pu-${crypto.randomUUID()}`,
        orderId: order.id,
        allocationId: parsed.data.allocationId ?? null,
        actorUserId: user.id,
        previousStage: order.status,
        newStage: parsed.data.newStage,
        unitsCompletedDelta: parsed.data.unitsCompletedDelta ?? 0,
        notes: parsed.data.notes.trim(),
      });

      await tx.insert(auditLogs).values({
        id: `aud-${crypto.randomUUID()}`,
        actorUserId: user.id,
        action: "ORDER_STATE_TRANSITION",
        entityType: "ORDER",
        entityId: order.id,
        metadata: {
          from: order.status,
          to: parsed.data.newStage,
          restoredCapacityUnits: restoredUnits,
        },
      });

      return { ok: true, status: parsed.data.newStage, restoredUnits };
    });

    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg === "NOT_FOUND") return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    if (msg.startsWith("INVALID_TRANSITION:")) {
      return NextResponse.json({ error: msg.replace("INVALID_TRANSITION:", "") }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
