import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { cartItems, products } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

const UpsertSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
  variantLabel: z.string().max(60).optional().nullable(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const db = await getDb();
  const rows = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      variantLabel: cartItems.variantLabel,
      quantity: cartItems.quantity,
      slug: products.slug,
      nameEn: products.nameEn,
      nameHi: products.nameHi,
      retailPricePaise: products.retailPricePaise,
      stockQty: products.stockQty,
      primaryImage: sql<string | null>`(SELECT url FROM product_images pi WHERE pi.product_id = ${products.id} ORDER BY pi.is_primary DESC LIMIT 1)`,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.userId, user.id));
  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to add items to your bag." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = UpsertSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });

  const db = await getDb();
  const [prod] = await db
    .select({ id: products.id, stockQty: products.stockQty, isPublished: products.isPublished })
    .from(products)
    .where(eq(products.id, parsed.data.productId))
    .limit(1);

  if (!prod || !prod.isPublished) {
    return NextResponse.json({ error: "Product unavailable." }, { status: 404 });
  }
  if (prod.stockQty < parsed.data.quantity) {
    return NextResponse.json({ error: `Only ${prod.stockQty} available in stock.` }, { status: 409 });
  }

  const [existing] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.userId, user.id), eq(cartItems.productId, prod.id)))
    .limit(1);

  if (existing) {
    const nextQty = Math.min(prod.stockQty, existing.quantity + parsed.data.quantity);
    await db
      .update(cartItems)
      .set({ quantity: nextQty, variantLabel: parsed.data.variantLabel ?? existing.variantLabel, updatedAt: new Date() })
      .where(eq(cartItems.id, existing.id));
  } else {
    await db.insert(cartItems).values({
      id: `cart-${crypto.randomUUID()}`,
      userId: user.id,
      productId: prod.id,
      variantLabel: parsed.data.variantLabel ?? null,
      quantity: parsed.data.quantity,
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const productId = req.nextUrl.searchParams.get("productId");
  if (!productId) return NextResponse.json({ error: "productId required." }, { status: 400 });
  const db = await getDb();
  await db
    .delete(cartItems)
    .where(and(eq(cartItems.userId, user.id), eq(cartItems.productId, productId)));
  return NextResponse.json({ ok: true });
}
