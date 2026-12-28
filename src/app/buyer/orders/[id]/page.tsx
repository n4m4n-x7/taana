import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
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
      <div className="space-y-12">
        <Link href="/buyer/orders" className="no-print inline-block text-xs text-subdued border-b border-transparent hover:border-ink hover:text-ink transition-colors">
          All orders
        </Link>

        {/* Distributed Fulfilment Progress — pure ledger table */}
        {distributed.allocations.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-ink/25">
              <h2 className="font-serif text-3xl text-ink">Distributed workshop progress</h2>
              <span className="text-xs text-forest tabular-nums">
                {distributed.summary.ordered} ordered · {distributed.summary.completed} completed ·{" "}
                {distributed.summary.qualityReview} QA · {distributed.summary.inProduction} in work
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border-stone text-left text-xs text-subdued">
                  <tr>
                    <th className="py-3 pr-4 font-normal">Workshop</th>
                    <th className="py-3 px-3 font-normal text-right">Assigned</th>
                    <th className="py-3 px-3 font-normal text-right">Completed</th>
                    <th className="py-3 px-3 font-normal text-right">QA review</th>
                    <th className="py-3 px-3 font-normal text-right">In work</th>
                    <th className="py-3 pl-4 font-normal text-right">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-stone">
                  {distributed.allocations.map((a) => (
                    <tr key={a.id}>
                      <td className="py-4 pr-4">
                        <span className="text-ink font-medium block">{a.workshopNameEn}</span>
                        <span className="text-xs text-subdued">{a.workshopLocality}</span>
                      </td>
                      <td className="py-4 px-3 text-right tabular-nums">{a.allocatedUnits}</td>
                      <td className="py-4 px-3 text-right tabular-nums text-forest">{a.completedUnits}</td>
                      <td className="py-4 px-3 text-right tabular-nums text-brass">{a.qualityReviewUnits}</td>
                      <td className="py-4 px-3 text-right tabular-nums">{a.inProductionUnits}</td>
                      <td className="py-4 pl-4 text-right text-xs text-subdued">{a.status.replace(/_/g, " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Commercial Invoice Summary + Open Supply-Chain Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif text-3xl text-ink pb-3 border-b border-ink/25">
              Items &amp; commercial invoice preview
            </h2>
            <div className="divide-y divide-border-stone text-sm">
              {items.map((it) => (
                <div key={it.id} className="py-4 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-ink font-medium">{it.titleSnapshot}</p>
                    <p className="text-xs text-subdued mt-0.5">
                      Qty {it.quantity} {it.variantLabel ? `· ${it.variantLabel}` : ""} · Unit {formatInrExact(it.unitPricePaise)}
                    </p>
                  </div>
                  <span className="tabular-nums text-ink">{formatInrExact(it.lineTotalPaise)}</span>
                </div>
              ))}
            </div>
            <dl className="border-t border-border-stone pt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-subdued">Merchandise subtotal</dt>
                <dd className="tabular-nums">{formatInrExact(order.merchandiseSubtotalPaise)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-subdued">Estimated shipping ({shipmentRows[0]?.incoterm ?? "DAP"})</dt>
                <dd className="tabular-nums">{formatInrExact(order.estimatedShippingPaise)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-subdued">Estimated taxes, customs &amp; duties</dt>
                <dd className="tabular-nums">{formatInrExact(order.estimatedTaxDutiesPaise)}</dd>
              </div>
              <div className="flex justify-between text-base font-medium text-ink pt-3 border-t border-ink/25">
                <dt>Total (simulated demo ledger)</dt>
                <dd className="tabular-nums">{formatInrExact(order.totalPayablePaise)}</dd>
              </div>
            </dl>
            <p className="text-[11px] text-subdued pt-2">
              Demonstration commercial invoice preview only. Not a live customs declaration or tax receipt. Est. dispatch: {formatShortDate(order.estimatedDispatchDate)}.
            </p>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-3xl text-ink pb-3 border-b border-ink/25">
              Supply-chain timeline
            </h2>
            <ol className="divide-y divide-border-stone">
              {updates.map((u) => (
                <li key={u.id} className="py-3.5 text-xs space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-medium text-ink">
                      {ORDER_STATUS_META[u.newStage]?.labelEn ?? u.newStage}
                      {u.unitsCompletedDelta > 0 ? ` (+${u.unitsCompletedDelta} pcs)` : ""}
                    </p>
                    <span className="text-subdued tabular-nums shrink-0">{formatDateTime(u.createdAt)}</span>
                  </div>
                  <p className="text-charcoal/80 leading-relaxed">{u.notes}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
