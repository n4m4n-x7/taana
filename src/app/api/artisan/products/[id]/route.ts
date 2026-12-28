import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { canManageWorkshop, getSessionUser } from "@/lib/auth";

const UpdateSchema = z.object({
  nameEn: z.string().min(3).max(120).optional(),
  nameHi: z.string().min(2).max(120).optional(),
  retailPriceInr: z.number().positive().max(500000).optional(),
  wholesalePriceInr: z.number().positive().max(500000).optional(),
  stockQty: z.number().int().min(0).max(500).optional(),
  leadTimeDays: z.number().int().min(1).max(120).optional(),
  storyEn: z.string().min(5).max(1200).optional(),
  storyHi: z.string().min(2).max(1200).optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const db = await getDb();
  const [prod] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!prod) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  if (!canManageWorkshop(user, prod.workshopId)) {
    return NextResponse.json({ error: "Forbidden: you cannot edit another workshop's product." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });

  await db
    .update(products)
    .set({
      ...(parsed.data.nameEn !== undefined ? { nameEn: parsed.data.nameEn.trim() } : {}),
      ...(parsed.data.nameHi !== undefined ? { nameHi: parsed.data.nameHi.trim() } : {}),
      ...(parsed.data.retailPriceInr !== undefined ? { retailPricePaise: Math.round(parsed.data.retailPriceInr * 100) } : {}),
      ...(parsed.data.wholesalePriceInr !== undefined ? { wholesalePricePaise: Math.round(parsed.data.wholesalePriceInr * 100) } : {}),
      ...(parsed.data.stockQty !== undefined ? { stockQty: parsed.data.stockQty } : {}),
      ...(parsed.data.leadTimeDays !== undefined ? { leadTimeDays: parsed.data.leadTimeDays } : {}),
      ...(parsed.data.storyEn !== undefined ? { storyEn: parsed.data.storyEn.trim() } : {}),
      ...(parsed.data.storyHi !== undefined ? { storyHi: parsed.data.storyHi.trim() } : {}),
      ...(parsed.data.isPublished !== undefined ? { isPublished: parsed.data.isPublished } : {}),
      updatedAt: new Date(),
    })
    .where(eq(products.id, prod.id));

  return NextResponse.json({ ok: true });
}
