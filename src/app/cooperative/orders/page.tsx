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
      <div className="space-y-8">
        {distributedLive.allocations.length > 0 && (
          <div className="rounded-[10px] border border-forest/25 bg-[#F2F6F4] p-6 space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-forest">
              Flagship distributed order · TA-2026-1001 (London)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-subdued">Ordered</p>
                <p className="font-serif text-4xl text-ink tabular-nums">{distributedLive.summary.ordered}</p>
              </div>
              <div>
                <p className="text-xs text-subdued">Embroidery completed</p>
                <p className="font-serif text-4xl text-forest tabular-nums">{distributedLive.summary.completed}</p>
              </div>
              <div>
                <p className="text-xs text-subdued">Quality review</p>
                <p className="font-serif text-4xl text-brass tabular-nums">{distributedLive.summary.qualityReview}</p>
              </div>
              <div>
                <p className="text-xs text-subdued">In production</p>
                <p className="font-serif text-4xl text-terracotta tabular-nums">{distributedLive.summary.inProduction}</p>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-linen/60 text-left text-xs text-subdued border-b border-border-stone">
              <tr>
                <th className="py-3 px-5 font-medium">Order</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium">Destination</th>
                <th className="py-3 px-4 font-medium">Stage</th>
                <th className="py-3 px-5 font-medium text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-stone/70">
              {allOrders.map((o) => (
                <tr key={o.id} className="hover:bg-linen/30">
                  <td className="py-3.5 px-5">
                    <Link href={`/buyer/orders/${o.id}`} className="font-mono text-xs font-semibold text-forest hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-subdued">{o.orderType}</td>
                  <td className="py-3.5 px-4">{o.destinationCity}, {o.destinationCountry}</td>
                  <td className="py-3.5 px-4 text-xs">{ORDER_STATUS_META[o.status]?.labelEn ?? o.status}</td>
                  <td className="py-3.5 px-5 text-right tabular-nums">{formatInrExact(o.merchandiseSubtotalPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WorkspaceShell>
  );
}
