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
      <div className="space-y-10">
        <dl className="grid grid-cols-3 border-t border-b border-ink/20 divide-x divide-border-stone">
          <div className="py-5 pr-4">
            <dt className="text-xs text-subdued">Recent orders</dt>
            <dd className="font-serif text-3xl sm:text-4xl text-ink tabular-nums mt-1">{myOrders.length}</dd>
          </div>
          <div className="py-5 px-4 sm:px-6">
            <dt className="text-xs text-subdued">Wholesale briefs</dt>
            <dd className="font-serif text-3xl sm:text-4xl text-ink tabular-nums mt-1">{myQuotes.length}</dd>
          </div>
          <div className="py-5 pl-4 sm:pl-6">
            <dt className="text-xs text-subdued">Display currency</dt>
            <dd className="font-serif text-2xl sm:text-3xl text-forest mt-1">{user.preferredCurrency}</dd>
          </div>
        </dl>

        <div className="space-y-4">
          <div className="pb-3 border-b border-border-stone flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-2xl sm:text-3xl text-ink">Active orders</h2>
            <Link href="/buyer/orders" className="text-xs text-ink border-b border-border-stone hover:border-ink">
              View all
            </Link>
          </div>
          {myOrders.length === 0 ? (
            <div className="py-12 border-b border-border-stone text-center space-y-3">
              <p className="text-sm text-subdued">No orders placed yet. Explore the marketplace to start.</p>
              <Button asChild variant="outline" size="sm">
                <Link href="/marketplace">Explore Crafts</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border-stone border-b border-border-stone text-sm">
              {myOrders.map((o) => {
                const statusTone =
                  o.status === "DISPUTED" || o.status === "CANCELLED"
                    ? "bg-terracotta"
                    : o.status === "DELIVERED" || o.status === "DISPATCHED"
                      ? "bg-forest"
                      : "bg-brass";
                return (
                  <Link
                    key={o.id}
                    href={`/buyer/orders/${o.id}`}
                    className="flex flex-wrap items-center justify-between gap-4 py-4 hover:bg-linen/40 -mx-2 px-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-medium text-forest">{o.orderNumber}</p>
                      <p className="text-ink mt-0.5 truncate">
                        {o.orderType === "WHOLESALE" ? "Distributed Wholesale Order" : "Retail Craft Order"} · {o.destinationCity}, {o.destinationCountry}
                      </p>
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-xs text-charcoal">
                        <span className={`h-1.5 w-1.5 rounded-full ${statusTone}`} aria-hidden="true" />
                        {ORDER_STATUS_META[o.status]?.labelEn ?? o.status}
                      </span>
                      <span className="tabular-nums font-medium text-ink min-w-[78px] text-right">
                        {formatInrExact(o.totalPayablePaise)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
