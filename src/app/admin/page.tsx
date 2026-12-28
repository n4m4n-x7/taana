import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, sql } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { auditLogs, craftPassports, orders, products, qrScanEvents, verificationRequests } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ADMIN_NAV } from "@/lib/workspace-nav";

export default async function AdminOverviewPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (!hasRole(user, ["REVIEWER", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const [prodCnt, passCnt, ordCnt, vCnt, flagCnt, recentLogs] = await Promise.all([
    db.select({ c: sql<number>`count(*)::int` }).from(products),
    db.select({ c: sql<number>`count(*)::int` }).from(craftPassports),
    db.select({ c: sql<number>`count(*)::int` }).from(orders),
    db.select({ c: sql<number>`count(*)::int` }).from(verificationRequests),
    db.select({ c: sql<number>`count(*)::int` }).from(qrScanEvents).where(sql`${qrScanEvents.isSuspiciousReport} = true`),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(8),
  ]);

  return (
    <WorkspaceShell
      title="Governance & review desk"
      subtitle="Monitor Craft Passport integrity, suspicious scan reports, catalogue records, and audit events."
      roleLabel={user.role === "ADMIN" ? "Administrator" : "Reviewer"}
      user={user}
      navItems={ADMIN_NAV}
      currentPath="/admin"
    >
      <div className="space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Products</p>
            <p className="font-serif text-4xl text-ink tabular-nums mt-1">{prodCnt[0]?.c ?? 0}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Craft Passports</p>
            <p className="font-serif text-4xl text-forest tabular-nums mt-1">{passCnt[0]?.c ?? 0}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Orders</p>
            <p className="font-serif text-4xl text-ink tabular-nums mt-1">{ordCnt[0]?.c ?? 0}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Review items</p>
            <p className="font-serif text-4xl text-brass tabular-nums mt-1">{vCnt[0]?.c ?? 0}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-5">
            <p className="text-xs text-subdued">Flagged scans</p>
            <p className="font-serif text-4xl text-terracotta tabular-nums mt-1">{flagCnt[0]?.c ?? 0}</p>
          </div>
        </div>

        <div className="rounded-[8px] border border-border-stone bg-white overflow-hidden">
          <div className="p-5 border-b border-border-stone flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ink">Recent audit trail</h2>
            <Link href="/admin/reports" className="text-xs text-forest hover:underline">Open reports →</Link>
          </div>
          <ul className="divide-y divide-border-stone/70 text-xs">
            {recentLogs.map((l) => (
              <li key={l.id} className="px-5 py-3.5 flex flex-wrap justify-between gap-2">
                <span className="font-mono font-medium text-ink">{l.action}</span>
                <span className="text-subdued">{l.entityType} · {l.entityId}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </WorkspaceShell>
  );
}
