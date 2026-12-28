import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { orders, verificationRequests, wholesaleRequests } from "@/db/schema";
import { getAllWorkshopsWithCapacity } from "@/server/queries";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { COOP_NAV } from "@/lib/workspace-nav";
import { Button } from "@/components/ui/button";
import { CapacityBarChart } from "@/features/cooperative/capacity-bar-chart";

export default async function CooperativeDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/cooperative");
  if (!hasRole(user, ["COOPERATIVE", "ADMIN", "REVIEWER"])) {
    redirect("/demo");
  }

  const db = await getDb();
  const [openReqs, allOrders, pendingVerif, workshops] = await Promise.all([
    db.select().from(wholesaleRequests).orderBy(desc(wholesaleRequests.createdAt)),
    db.select().from(orders).orderBy(desc(orders.createdAt)),
    db.select().from(verificationRequests).where(eq(verificationRequests.status, "PENDING")),
    getAllWorkshopsWithCapacity(),
  ]);

  const lkoChart = workshops
    .filter((w) => w.districtNameEn === "Lucknow")
    .map((w) => {
      const slot = w.slots[0];
      const total = slot?.totalUnits ?? w.weeklyCapacityUnits;
      const committed = slot?.committedUnits ?? 0;
      return {
        name: w.nameEn.split(" ")[0],
        committed,
        free: Math.max(0, total - committed),
      };
    });

  const totalFree = lkoChart.reduce((sum, w) => sum + w.free, 0);

  return (
    <WorkspaceShell
      title="Cooperative operations"
      subtitle="Coordinate distributed wholesale demand, monitor collective capacity, and review Craft Passports."
      roleLabel="Cooperative Manager"
      user={user}
      navItems={COOP_NAV}
      currentPath="/cooperative"
      action={
        <Button asChild size="sm">
          <Link href="/cooperative/allocation">Open allocation engine</Link>
        </Button>
      }
    >
      <div className="space-y-12">
        {/* Crisp Operational KPI Strip */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-ink/20 divide-y lg:divide-y-0 lg:divide-x divide-border-stone">
          <div className="py-5 lg:pr-6">
            <dt className="text-xs text-subdued">Wholesale requests</dt>
            <dd className="text-3xl sm:text-4xl font-serif text-ink tabular-nums mt-1">{openReqs.length}</dd>
          </div>
          <div className="py-5 pl-4 lg:px-6">
            <dt className="text-xs text-subdued">Active &amp; past orders</dt>
            <dd className="text-3xl sm:text-4xl font-serif text-ink tabular-nums mt-1">{allOrders.length}</dd>
          </div>
          <div className="py-5 lg:px-6">
            <dt className="text-xs text-subdued">Pending reviews</dt>
            <dd className="text-3xl sm:text-4xl font-serif text-terracotta tabular-nums mt-1">{pendingVerif.length}</dd>
          </div>
          <div className="py-5 pl-4 lg:pl-6">
            <dt className="text-xs text-subdued">Open Lucknow slots / wk</dt>
            <dd className="text-3xl sm:text-4xl font-serif text-forest tabular-nums mt-1">{totalFree}</dd>
          </div>
        </dl>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border-stone">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-ink">Lucknow cluster — current week load</h2>
                <p className="text-xs text-subdued mt-0.5">Committed reservations vs open capacity across the 4 Chikankari collectives.</p>
              </div>
              <Link href="/cooperative/artisans" className="text-xs text-ink border-b border-border-stone hover:border-ink">
                Manage schedules
              </Link>
            </div>
            <CapacityBarChart data={lkoChart} />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-border-stone">
              <h2 className="font-serif text-2xl sm:text-3xl text-ink">Incoming briefs</h2>
              <Link href="/cooperative/allocation" className="text-xs text-ink border-b border-border-stone hover:border-ink">
                All ({openReqs.length})
              </Link>
            </div>
            <ul className="divide-y divide-border-stone text-xs">
              {openReqs.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link href="/cooperative/allocation" className="py-3.5 flex items-start justify-between gap-4 hover:bg-linen/45 -mx-2 px-2 transition-colors">
                    <div className="min-w-0">
                      <span className="font-mono text-forest">{r.requestCode}</span>
                      <p className="text-sm text-ink font-medium truncate mt-0.5">{r.title}</p>
                      <p className="text-subdued mt-0.5 tabular-nums">{r.quantity} pcs · {r.destinationCity}</p>
                    </div>
                    <span className="text-[11px] text-subdued shrink-0 pt-0.5">
                      {r.status.replace(/_/g, " ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
