import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { orderAllocations, orderItems, orders } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  let rows;
  if (user.role === "ADMIN" || user.role === "COOPERATIVE" || user.role === "REVIEWER") {
    rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
  } else if (user.role === "ARTISAN" && user.workshopIds.length > 0) {
    const allocs = await db
      .select({ orderId: orderAllocations.orderId })
      .from(orderAllocations)
      .where(inArray(orderAllocations.workshopId, user.workshopIds));
    const orderIds = allocs.map((a) => a.orderId).filter((id): id is string => Boolean(id));
    rows = orderIds.length > 0
      ? await db.select().from(orders).where(inArray(orders.id, orderIds)).orderBy(desc(orders.createdAt))
      : [];
  } else {
    rows = await db.select().from(orders).where(eq(orders.buyerUserId, user.id)).orderBy(desc(orders.createdAt));
  }

  const enriched = await Promise.all(
    rows.map(async (o) => {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
      return { ...o, items };
    })
  );

  return NextResponse.json({ orders: enriched });
}
