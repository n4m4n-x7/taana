import crypto from "crypto";
import { addDays, format } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { crafts, districts, orderAllocations, wholesaleRequests, workshops } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

const CreateSchema = z.object({
  buyerOrganisation: z.string().min(2).max(120),
  destinationCountry: z.string().min(2).max(60),
  destinationCity: z.string().min(2).max(60),
  craftId: z.string().min(1),
  districtId: z.string().min(1),
  productId: z.string().optional().nullable(),
  title: z.string().min(5).max(160),
  quantity: z.number().int().min(1).max(2000),
  requiredMaterial: z.string().min(2).max(60),
  requiredQualityTier: z.enum(["Standard", "Premium", "Heirloom"]).default("Premium"),
  maxUnitBudgetInr: z.number().positive().max(1000000),
  deliveryWindowDays: z.number().int().min(3).max(180),
  naturalLanguageSource: z.string().max(1500).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const db = await getDb();
  const baseRows =
    user.role === "ADMIN" || user.role === "COOPERATIVE" || user.role === "REVIEWER"
      ? await db
          .select({
            request: wholesaleRequests,
            craftNameEn: crafts.nameEn,
            districtNameEn: districts.nameEn,
          })
          .from(wholesaleRequests)
          .innerJoin(crafts, eq(wholesaleRequests.craftId, crafts.id))
          .innerJoin(districts, eq(wholesaleRequests.districtId, districts.id))
          .orderBy(desc(wholesaleRequests.createdAt))
      : await db
          .select({
            request: wholesaleRequests,
            craftNameEn: crafts.nameEn,
            districtNameEn: districts.nameEn,
          })
          .from(wholesaleRequests)
          .innerJoin(crafts, eq(wholesaleRequests.craftId, crafts.id))
          .innerJoin(districts, eq(wholesaleRequests.districtId, districts.id))
          .where(eq(wholesaleRequests.buyerUserId, user.id))
          .orderBy(desc(wholesaleRequests.createdAt));

  const enriched = await Promise.all(
    baseRows.map(async (r) => {
      const allocs = await db
        .select({
          allocation: orderAllocations,
          workshopNameEn: workshops.nameEn,
          workshopLocality: workshops.localityPublic,
        })
        .from(orderAllocations)
        .innerJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
        .where(eq(orderAllocations.wholesaleRequestId, r.request.id));
      return { ...r, allocations: allocs };
    })
  );

  return NextResponse.json({ requests: enriched });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to submit a wholesale brief." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid wholesale brief." }, { status: 400 });
  }

  const db = await getDb();
  const id = `wreq-${crypto.randomUUID()}`;
  const requestCode = `WHL-2026-${String(Math.floor(1100 + Math.random() * 8800))}`;
  const requestedByDate = format(addDays(new Date(), parsed.data.deliveryWindowDays), "yyyy-MM-dd");

  await db.insert(wholesaleRequests).values({
    id,
    requestCode,
    buyerUserId: user.id,
    buyerOrganisation: parsed.data.buyerOrganisation.trim(),
    destinationCountry: parsed.data.destinationCountry.trim(),
    destinationCity: parsed.data.destinationCity.trim(),
    craftId: parsed.data.craftId,
    districtId: parsed.data.districtId,
    productId: parsed.data.productId || null,
    title: parsed.data.title.trim(),
    quantity: parsed.data.quantity,
    requiredMaterial: parsed.data.requiredMaterial.trim(),
    requiredQualityTier: parsed.data.requiredQualityTier,
    maxUnitBudgetPaise: Math.round(parsed.data.maxUnitBudgetInr * 100),
    deliveryWindowDays: parsed.data.deliveryWindowDays,
    requestedByDate,
    naturalLanguageSource: parsed.data.naturalLanguageSource?.trim() || null,
    notes: parsed.data.notes?.trim() || null,
    status: "OPEN",
    isDemoRecord: user.isDemoAccount,
  });

  return NextResponse.json({ id, requestCode, requestedByDate }, { status: 201 });
}
