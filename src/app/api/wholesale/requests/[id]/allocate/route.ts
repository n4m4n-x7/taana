import crypto from "crypto";
import { format } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  auditLogs,
  orderAllocations,
  wholesaleRequests,
  workshopCapacity,
  workshops,
} from "@/db/schema";
import { getSessionUser, hasRole } from "@/lib/auth";
import { computeWholesaleAllocation } from "@/lib/capacity-engine";

const AllocateSchema = z.object({
  persist: z.boolean().default(true),
  overrides: z
    .array(
      z.object({
        workshopId: z.string(),
        units: z.number().int().min(0).max(1000),
      })
    )
    .optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const parsed = AllocateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid allocation payload." }, { status: 400 });
  }

  const db = await getDb();
  const [request] = await db.select().from(wholesaleRequests).where(eq(wholesaleRequests.id, id)).limit(1);
  if (!request) return NextResponse.json({ error: "Wholesale request not found." }, { status: 404 });

  // Preview is allowed for the owning buyer, cooperative, reviewer, or admin.
  // Persisting allocation proposals requires COOPERATIVE or ADMIN.
  const canPreview =
    request.buyerUserId === user.id || hasRole(user, ["COOPERATIVE", "ADMIN", "REVIEWER"]);
  if (!canPreview) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  if (parsed.data.persist && !hasRole(user, ["COOPERATIVE", "ADMIN"])) {
    return NextResponse.json(
      { error: "Only cooperative managers or administrators can publish allocation proposals." },
      { status: 403 }
    );
  }

  const allWorkshops = await db.select().from(workshops);
  const allSlots = await db.select().from(workshopCapacity);

  const engineWorkshops = allWorkshops.map((w) => ({
    workshopId: w.id,
    workshopName: w.nameEn,
    locationPublic: w.localityPublic,
    craftId: w.craftId,
    districtId: w.districtId,
    qualityTier: w.qualityTier,
    supportedMaterials: w.supportedMaterials,
    unitPricePaise: w.defaultWholesaleUnitPricePaise,
    finishingBufferDays: w.finishingBufferDays,
    weeklyCapacityFallback: w.weeklyCapacityUnits,
    weeklySlots: allSlots
      .filter((s) => s.workshopId === w.id)
      .map((s) => ({
        weekStart: s.weekStart,
        totalUnits: s.totalUnits,
        committedUnits: s.committedUnits,
      })),
  }));

  const startIso = format(new Date(), "yyyy-MM-dd");
  const plan = computeWholesaleAllocation(
    {
      quantity: request.quantity,
      craftId: request.craftId,
      districtId: request.districtId,
      requiredMaterial: request.requiredMaterial,
      requiredQualityTier: request.requiredQualityTier,
      maxUnitBudgetPaise: request.maxUnitBudgetPaise,
      startDate: startIso,
      requestedByDate: request.requestedByDate,
    },
    engineWorkshops
  );

  // If cooperative supplied manual overrides, apply them strictly capped at available capacity
  const overrideMap = new Map(parsed.data.overrides?.map((o) => [o.workshopId, o.units]) ?? []);
  const finalAllocations =
    overrideMap.size > 0
      ? plan.allocations
          .map((a) => {
            const overrideUnits = overrideMap.has(a.workshopId)
              ? Math.min(a.availableCapacityInWindow, overrideMap.get(a.workshopId)!)
              : a.allocatedUnits;
            return {
              ...a,
              allocatedUnits: overrideUnits,
              lineTotalPaise: overrideUnits * a.unitPricePaise,
            };
          })
          .filter((a) => a.allocatedUnits > 0)
      : plan.allocations;

  if (parsed.data.persist) {
    await db.transaction(async (tx) => {
      // Clear unaccepted prior PROPOSED/PENDING proposals for this request
      await tx
        .delete(orderAllocations)
        .where(
          and(
            eq(orderAllocations.wholesaleRequestId, request.id),
            eq(orderAllocations.status, "PENDING_ACCEPTANCE")
          )
        );

      for (const a of finalAllocations) {
        await tx.insert(orderAllocations).values({
          id: `alloc-${crypto.randomUUID()}`,
          wholesaleRequestId: request.id,
          workshopId: a.workshopId,
          allocatedUnits: a.allocatedUnits,
          completedUnits: 0,
          qualityReviewUnits: 0,
          inProductionUnits: 0,
          unitPricePaise: a.unitPricePaise,
          windowStartDate: a.windowStartDate,
          windowEndDate: a.windowEndDate,
          estimatedCompletionDate: a.estimatedCompletionDate,
          status: "PENDING_ACCEPTANCE",
        });
      }

      const allocatedTotal = finalAllocations.reduce((s, a) => s + a.allocatedUnits, 0);
      const shortfall = Math.max(0, request.quantity - allocatedTotal);

      await tx
        .update(wholesaleRequests)
        .set({
          status: shortfall > 0 ? "PARTIAL_SHORTFALL" : "ALLOCATED",
          shortfallUnits: shortfall,
          earliestFeasibleDate: plan.earliestFeasibleDate,
          allocationExplanation: plan.explanationDeterministic,
          updatedAt: new Date(),
        })
        .where(eq(wholesaleRequests.id, request.id));

      await tx.insert(auditLogs).values({
        id: `aud-${crypto.randomUUID()}`,
        actorUserId: user.id,
        action: "GENERATE_ALLOCATION_PLAN",
        entityType: "WHOLESALE_REQUEST",
        entityId: request.id,
        metadata: {
          allocatedTotal,
          shortfall,
          workshopCount: finalAllocations.length,
        },
      });
    });
  }

  return NextResponse.json({
    plan: {
      ...plan,
      allocations: finalAllocations,
    },
    persisted: parsed.data.persist,
  });
}
