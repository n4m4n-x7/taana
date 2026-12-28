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
      <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-linen/60 text-left text-xs text-subdued border-b border-border-stone">
            <tr>
              <th className="py-3 px-5 font-medium">Order</th>
              <th className="py-3 px-4 font-medium">Type</th>
              <th className="py-3 px-4 font-medium">Destination</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium">Est. Dispatch</th>
              <th className="py-3 px-5 font-medium text-right">Total (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-stone/70">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-linen/30">
                <td className="py-3.5 px-5">
                  <Link href={`/buyer/orders/${o.id}`} className="font-mono text-xs font-semibold text-forest hover:underline">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="py-3.5 px-4 text-xs text-subdued">{o.orderType}</td>
                <td className="py-3.5 px-4">{o.destinationCity}, {o.destinationCountry}</td>
                <td className="py-3.5 px-4">
                  <span className="text-xs bg-ivory border border-border-stone px-2 py-0.5 rounded-[4px]">
                    {ORDER_STATUS_META[o.status]?.labelEn ?? o.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-xs text-subdued">{formatShortDate(o.estimatedDispatchDate)}</td>
                <td className="py-3.5 px-5 text-right tabular-nums font-medium">{formatInrExact(o.totalPayablePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WorkspaceShell>
  );
}
