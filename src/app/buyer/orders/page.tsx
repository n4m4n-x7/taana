import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { BUYER_NAV } from "@/lib/workspace-nav";
import { formatInrExact } from "@/lib/money";
import { ORDER_STATUS_META } from "@/lib/order-lifecycle";
import { formatShortDate } from "@/lib/utils";

export default async function BuyerOrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/buyer/orders");
  const db = await getDb();
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.buyerUserId, user.id))
    .orderBy(desc(orders.createdAt));

  return (
    <WorkspaceShell
      title="Orders"
      subtitle="Every order preserves its full supply-chain history and separated export breakdown."
      roleLabel="Buyer"
      user={user}
      navItems={BUYER_NAV}
      currentPath="/buyer/orders"
    >
      <div className="overflow-x-auto border-t border-b border-border-stone">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-subdued border-b border-border-stone">
            <tr>
              <th className="py-3 pr-4 font-normal">Order</th>
              <th className="py-3 px-4 font-normal">Type</th>
              <th className="py-3 px-4 font-normal">Destination</th>
              <th className="py-3 px-4 font-normal">Status</th>
              <th className="py-3 px-4 font-normal">Est. dispatch</th>
              <th className="py-3 pl-4 font-normal text-right">Total (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-stone">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-linen/35 transition-colors">
                <td className="py-4 pr-4 whitespace-nowrap">
                  <Link href={`/buyer/orders/${o.id}`} className="font-mono text-xs font-medium text-forest hover:underline">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="py-4 px-4 text-xs text-subdued">{o.orderType}</td>
                <td className="py-4 px-4">{o.destinationCity}, {o.destinationCountry}</td>
                <td className="py-4 px-4 text-xs text-ink whitespace-nowrap">
                  {ORDER_STATUS_META[o.status]?.labelEn ?? o.status}
                </td>
                <td className="py-4 px-4 text-xs text-subdued whitespace-nowrap">{formatShortDate(o.estimatedDispatchDate)}</td>
                <td className="py-4 pl-4 text-right tabular-nums font-medium text-ink whitespace-nowrap">{formatInrExact(o.totalPayablePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WorkspaceShell>
  );
}
