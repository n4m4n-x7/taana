import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/db";
import { orders, wholesaleRequests } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { Button } from "@/components/ui/button";
import { formatInrExact } from "@/lib/money";
import { ORDER_STATUS_META } from "@/lib/order-lifecycle";

import { BUYER_NAV } from "@/lib/workspace-nav";

export default async function BuyerDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/buyer");

  const db = await getDb();
  const [myOrders, myQuotes] = await Promise.all([
    db.select().from(orders).where(eq(orders.buyerUserId, user.id)).orderBy(desc(orders.createdAt)).limit(5),
    db.select().from(wholesaleRequests).where(eq(wholesaleRequests.buyerUserId, user.id)).orderBy(desc(wholesaleRequests.createdAt)).limit(5),
  ]);

  return (
    <WorkspaceShell
      title="Buyer workspace"
      subtitle="Track retail and distributed wholesale orders, export estimates, and saved crafts."
      roleLabel="Buyer"
      user={user}
      navItems={BUYER_NAV}
      currentPath="/buyer"
      action={
        <Button asChild size="sm">
          <Link href="/wholesale">New wholesale brief</Link>
        </Button>
      }
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Recent orders</p>
            <p className="font-serif text-4xl text-ink tabular-nums mt-1">{myOrders.length}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Wholesale briefs</p>
            <p className="font-serif text-4xl text-ink tabular-nums mt-1">{myQuotes.length}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Display preference</p>
            <p className="font-serif text-3xl text-forest mt-1">{user.preferredCurrency}</p>
          </div>
        </div>

        <div className="rounded-[8px] border border-border-stone bg-white overflow-hidden">
          <div className="p-5 border-b border-border-stone flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ink">Active orders</h2>
            <Link href="/buyer/orders" className="text-xs text-forest hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-border-stone/70 text-sm">
            {myOrders.length === 0 ? (
              <p className="p-6 text-subdued">No orders placed yet. Explore the marketplace to start.</p>
            ) : (
              myOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/buyer/orders/${o.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-linen/40 transition-colors"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-forest">{o.orderNumber}</p>
                    <p className="text-ink font-medium mt-0.5">
                      {o.orderType === "WHOLESALE" ? "Distributed Wholesale Order" : "Retail Craft Order"} · {o.destinationCity}, {o.destinationCountry}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs bg-linen border border-border-stone px-2.5 py-1 rounded-[6px]">
                      {ORDER_STATUS_META[o.status]?.labelEn ?? o.status}
                    </span>
                    <span className="tabular-nums font-medium text-ink">{formatInrExact(o.totalPayablePaise)}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
