import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/db";
import { orderItems, orders, productionUpdates, shipments } from "@/db/schema";
import { getDistributedOrderProgress } from "@/server/queries";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { BUYER_NAV } from "@/lib/workspace-nav";
import { formatInrExact } from "@/lib/money";
import { formatDateTime, formatShortDate } from "@/lib/utils";
import { getAllowedNextStates, ORDER_STATUS_META, type OrderStatus } from "@/lib/order-lifecycle";
import { OrderActionClient } from "@/features/buyer/order-action-client";

export default async function BuyerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;

  const db = await getDb();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) notFound();

  const isAllowed =
    order.buyerUserId === user.id || ["COOPERATIVE", "ADMIN", "REVIEWER"].includes(user.role);
  if (!isAllowed) notFound();

  const [items, updates, shipmentRows, distributed] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db.select().from(productionUpdates).where(eq(productionUpdates.orderId, order.id)).orderBy(asc(productionUpdates.createdAt)),
    db.select().from(shipments).where(eq(shipments.orderId, order.id)),
    getDistributedOrderProgress(order.id),
  ]);

  const allowedNext = getAllowedNextStates(order.status as OrderStatus, user.role).map((st) => ({
    status: st,
    label:
      st === "CANCELLED"
        ? "Cancel order"
        : st === "DISPUTED"
          ? "Report issue"
          : `Mark ${ORDER_STATUS_META[st].labelEn}`,
  }));

  return (
    <WorkspaceShell
      title={`Order ${order.orderNumber}`}
      subtitle={`${order.destinationCity}, ${order.destinationCountry} · Simulated ledger record (${ORDER_STATUS_META[order.status]?.labelEn})`}
      roleLabel="Buyer"
      user={user}
      navItems={BUYER_NAV}
      currentPath="/buyer/orders"
      action={<OrderActionClient orderId={order.id} allowedNext={allowedNext} />}
    >
      <div className="space-y-8">
        <Link href="/buyer/orders" className="no-print inline-flex items-center gap-1.5 text-xs text-subdued hover:text-forest">
          <ArrowLeft className="h-3.5 w-3.5" /> All orders
        </Link>

        {/* Distributed Fulfilment Progress (if wholesale multi-workshop) */}
        {distributed.allocations.length > 0 && (
          <div className="rounded-[10px] border border-border-stone bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-ink">Distributed workshop progress</h2>
              <span className="text-xs font-medium text-forest bg-[#E6F1ED] px-2.5 py-1 rounded-[6px] tabular-nums">
                {distributed.summary.ordered} ordered · {distributed.summary.completed} completed ·{" "}
                {distributed.summary.qualityReview} quality review · {distributed.summary.inProduction} in production
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-linen/60 text-left text-xs text-subdued">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Workshop</th>
                    <th className="py-2.5 px-3 font-medium text-right">Assigned</th>
                    <th className="py-2.5 px-3 font-medium text-right">Completed</th>
                    <th className="py-2.5 px-3 font-medium text-right">QA Review</th>
                    <th className="py-2.5 px-3 font-medium text-right">In Work</th>
                    <th className="py-2.5 px-4 font-medium">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-stone/70">
                  {distributed.allocations.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 px-4">
                        <span className="font-medium text-ink block">{a.workshopNameEn}</span>
                        <span className="text-xs text-subdued">{a.workshopLocality}</span>
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums">{a.allocatedUnits}</td>
                      <td className="py-3 px-3 text-right tabular-nums text-forest font-medium">{a.completedUnits}</td>
                      <td className="py-3 px-3 text-right tabular-nums text-brass font-medium">{a.qualityReviewUnits}</td>
                      <td className="py-3 px-3 text-right tabular-nums">{a.inProductionUnits}</td>
                      <td className="py-3 px-4 text-xs">{a.status.replace(/_/g, " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Commercial Invoice Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-[10px] border border-border-stone bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ink">Items & commercial invoice preview</h2>
            <div className="divide-y divide-border-stone/70 text-sm">
              {items.map((it) => (
                <div key={it.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-ink">{it.titleSnapshot}</p>
                    <p className="text-xs text-subdued">
                      Qty {it.quantity} {it.variantLabel ? `· ${it.variantLabel}` : ""} · Unit {formatInrExact(it.unitPricePaise)}
                    </p>
                  </div>
                  <span className="tabular-nums font-medium">{formatInrExact(it.lineTotalPaise)}</span>
                </div>
              ))}
            </div>
            <dl className="border-t border-border-stone pt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-subdued">Merchandise subtotal</dt>
                <dd className="tabular-nums">{formatInrExact(order.merchandiseSubtotalPaise)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-subdued">Estimated shipping ({shipmentRows[0]?.incoterm ?? "DAP"})</dt>
                <dd className="tabular-nums">{formatInrExact(order.estimatedShippingPaise)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-subdued">Estimated taxes, customs & duties</dt>
                <dd className="tabular-nums">{formatInrExact(order.estimatedTaxDutiesPaise)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold text-ink pt-2 border-t border-border-stone">
                <dt>Total (simulated demo ledger)</dt>
                <dd className="tabular-nums">{formatInrExact(order.totalPayablePaise)}</dd>
              </div>
            </dl>
            <p className="text-[11px] text-subdued">
              Demonstration commercial invoice preview only. Not a live customs declaration or tax receipt. Est. dispatch: {formatShortDate(order.estimatedDispatchDate)}.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-[10px] border border-border-stone bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ink">Supply-chain timeline</h2>
            <ol className="relative border-l border-border-stone ml-2 pl-5 space-y-4">
              {updates.map((u) => (
                <li key={u.id} className="relative text-xs">
                  <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-forest border-2 border-white" />
                  <p className="font-semibold text-ink">
                    {ORDER_STATUS_META[u.newStage]?.labelEn ?? u.newStage}
                    {u.unitsCompletedDelta > 0 ? ` (+${u.unitsCompletedDelta} pcs)` : ""}
                  </p>
                  <p className="text-charcoal/80 mt-0.5">{u.notes}</p>
                  <p className="text-subdued mt-0.5 tabular-nums">{formatDateTime(u.createdAt)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
