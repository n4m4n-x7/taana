import Link from "next/link";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { getDistributedOrderProgress } from "@/server/queries";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { COOP_NAV } from "@/lib/workspace-nav";
import { ORDER_STATUS_META } from "@/lib/order-lifecycle";
import { formatInrExact } from "@/lib/money";

export default async function CooperativeOrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/cooperative/orders");
  if (!hasRole(user, ["COOPERATIVE", "ADMIN", "REVIEWER"])) redirect("/demo");

  const db = await getDb();
  const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const distributedLive = await getDistributedOrderProgress("ord-whl-60-live");

  return (
    <WorkspaceShell
      title="Distributed orders"
      subtitle="Monitor multi-workshop production progress computed directly from PostgreSQL allocation records."
      roleLabel="Cooperative Manager"
      user={user}
      navItems={COOP_NAV}
      currentPath="/cooperative/orders"
    >
      <div className="space-y-10">
        {distributedLive.allocations.length > 0 && (() => {
          const s = distributedLive.summary;
          const total = Math.max(1, s.ordered);
          return (
            <div className="border-t-2 border-t-forest border-b border-b-border-stone py-6 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs text-subdued">Flagship distributed order · TA-2026-1001 (London)</p>
                  <p className="font-serif text-2xl sm:text-3xl text-ink mt-0.5">60 White Chikankari Kurtas</p>
                </div>
                <Link href="/buyer/orders/ord-whl-60-live" className="text-xs text-ink border-b border-ink pb-0.5 hover:text-forest hover:border-forest">
                  Open full order timeline
                </Link>
              </div>
              <div className="h-2.5 w-full bg-linen-deep/70 flex overflow-hidden" role="img" aria-label={`${s.completed} completed, ${s.qualityReview} quality review, ${s.inProduction} in production of ${s.ordered} ordered`}>
                <div className="h-full bg-forest" style={{ width: `${(s.completed / total) * 100}%` }} />
                <div className="h-full bg-brass" style={{ width: `${(s.qualityReview / total) * 100}%` }} />
                <div className="h-full bg-terracotta/80" style={{ width: `${(s.inProduction / total) * 100}%` }} />
              </div>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-sm">
                <div>
                  <dt className="text-xs text-subdued">Ordered</dt>
                  <dd className="font-serif text-3xl text-ink tabular-nums mt-0.5">{s.ordered}</dd>
                </div>
                <div>
                  <dt className="text-xs text-subdued inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-forest" aria-hidden="true" /> Completed
                  </dt>
                  <dd className="font-serif text-3xl text-forest tabular-nums mt-0.5">{s.completed}</dd>
                </div>
                <div>
                  <dt className="text-xs text-subdued inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-brass" aria-hidden="true" /> Quality review
                  </dt>
                  <dd className="font-serif text-3xl text-[#7A4E16] tabular-nums mt-0.5">{s.qualityReview}</dd>
                </div>
                <div>
                  <dt className="text-xs text-subdued inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-terracotta/80" aria-hidden="true" /> In production
                  </dt>
                  <dd className="font-serif text-3xl text-terracotta tabular-nums mt-0.5">{s.inProduction}</dd>
                </div>
              </dl>
            </div>
          );
        })()}

        <div className="overflow-x-auto border-t border-b border-border-stone">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-subdued border-b border-border-stone">
              <tr>
                <th className="py-3 pr-4 font-normal">Order</th>
                <th className="py-3 px-4 font-normal">Type</th>
                <th className="py-3 px-4 font-normal">Destination</th>
                <th className="py-3 px-4 font-normal">Stage</th>
                <th className="py-3 pl-4 font-normal text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-stone">
              {allOrders.map((o) => (
                <tr key={o.id} className="hover:bg-linen/35 transition-colors">
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    <Link href={`/buyer/orders/${o.id}`} className="font-mono text-xs font-medium text-forest hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-subdued">{o.orderType}</td>
                  <td className="py-3.5 px-4">{o.destinationCity}, {o.destinationCountry}</td>
                  <td className="py-3.5 px-4 text-xs text-ink">{ORDER_STATUS_META[o.status]?.labelEn ?? o.status}</td>
                  <td className="py-3.5 pl-4 text-right tabular-nums text-ink">{formatInrExact(o.merchandiseSubtotalPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WorkspaceShell>
  );
}
