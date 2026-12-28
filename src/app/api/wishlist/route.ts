import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { wishlists } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

const Schema = z.object({ productId: z.string().min(1) });

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "productId required." }, { status: 400 });

  const db = await getDb();
  const [existing] = await db
    .select()
    .from(wishlists)
    .where(and(eq(wishlists.userId, user.id), eq(wishlists.productId, parsed.data.productId)))
    .limit(1);

  if (existing) {
    await db.delete(wishlists).where(eq(wishlists.id, existing.id));
    return NextResponse.json({ saved: false });
  }

  await db.insert(wishlists).values({
    id: `wl-${crypto.randomUUID()}`,
    userId: user.id,
    productId: parsed.data.productId,
  });
  return NextResponse.json({ saved: true });
}
