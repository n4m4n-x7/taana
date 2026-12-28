import Link from "next/link";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ADMIN_NAV } from "@/lib/workspace-nav";
import { ORDER_STATUS_META } from "@/lib/order-lifecycle";
import { formatInrExact } from "@/lib/money";

export default async function AdminOrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/orders");
  if (!hasRole(user, ["REVIEWER", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));

  return (
    <WorkspaceShell
      title="Orders oversight"
      subtitle="Platform-wide retail and wholesale demonstration orders."
      roleLabel={user.role === "ADMIN" ? "Administrator" : "Reviewer"}
      user={user}
      navItems={ADMIN_NAV}
      currentPath="/admin/orders"
    >
      <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-linen/60 text-left text-xs text-subdued border-b border-border-stone">
            <tr>
              <th className="py-3 px-5 font-medium">Order</th>
              <th className="py-3 px-4 font-medium">Type</th>
              <th className="py-3 px-4 font-medium">Destination</th>
              <th className="py-3 px-4 font-medium">Stage</th>
              <th className="py-3 px-5 font-medium text-right">Total (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-stone/70">
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="py-3 px-5">
                  <Link href={`/buyer/orders/${o.id}`} className="font-mono text-xs font-semibold text-forest hover:underline">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="py-3 px-4 text-xs">{o.orderType}</td>
                <td className="py-3 px-4 text-xs">{o.destinationCity}, {o.destinationCountry}</td>
                <td className="py-3 px-4 text-xs">{ORDER_STATUS_META[o.status]?.labelEn ?? o.status}</td>
                <td className="py-3 px-5 text-right tabular-nums">{formatInrExact(o.totalPayablePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WorkspaceShell>
  );
}
