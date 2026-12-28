import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orderAllocations, orderItems, orders, payments, productionUpdates, shipments, workshops } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const db = await getDb();

  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const allocs = await db
    .select({
      allocation: orderAllocations,
      workshopNameEn: workshops.nameEn,
      workshopLocality: workshops.localityPublic,
    })
    .from(orderAllocations)
    .innerJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
    .where(eq(orderAllocations.orderId, order.id));

  const isAssignedArtisan = allocs.some((a) => user.workshopIds.includes(a.allocation.workshopId));
  const allowed =
    user.role === "ADMIN" ||
    user.role === "COOPERATIVE" ||
    user.role === "REVIEWER" ||
    order.buyerUserId === user.id ||
    isAssignedArtisan;

  if (!allowed) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const [items, updates, paymentRows, shipmentRows] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db.select().from(productionUpdates).where(eq(productionUpdates.orderId, order.id)).orderBy(asc(productionUpdates.createdAt)),
    db.select().from(payments).where(eq(payments.orderId, order.id)),
    db.select().from(shipments).where(eq(shipments.orderId, order.id)),
  ]);

  return NextResponse.json({ order, items, allocations: allocs, timeline: updates, payments: paymentRows, shipments: shipmentRows });
}
