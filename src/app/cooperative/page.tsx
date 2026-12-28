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
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Wholesale requests</p>
            <p className="font-serif text-4xl text-ink tabular-nums mt-1">{openReqs.length}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Active & past orders</p>
            <p className="font-serif text-4xl text-ink tabular-nums mt-1">{allOrders.length}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Pending reviews</p>
            <p className="font-serif text-4xl text-terracotta tabular-nums mt-1">{pendingVerif.length}</p>
          </div>
        </div>

        <div className="rounded-[10px] border border-border-stone bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl text-ink">Lucknow cluster — current week load</h2>
              <p className="text-xs text-subdued">Committed reservations vs open capacity across the 4 Chikankari collectives.</p>
            </div>
            <Link href="/cooperative/artisans" className="text-xs text-forest hover:underline">Manage schedules →</Link>
          </div>
          <CapacityBarChart data={lkoChart} />
        </div>
      </div>
    </WorkspaceShell>
  );
}
