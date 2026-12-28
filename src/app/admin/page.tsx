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
      <div className="space-y-10">
        <dl className="grid grid-cols-2 lg:grid-cols-5 border-t border-b border-ink/20 divide-y lg:divide-y-0 lg:divide-x divide-border-stone">
          <div className="py-5 lg:pr-5">
            <dt className="text-xs text-subdued">Products</dt>
            <dd className="font-serif text-3xl sm:text-4xl text-ink tabular-nums mt-1">{prodCnt[0]?.c ?? 0}</dd>
          </div>
          <div className="py-5 pl-4 lg:px-5">
            <dt className="text-xs text-subdued">Craft Passports</dt>
            <dd className="font-serif text-3xl sm:text-4xl text-forest tabular-nums mt-1">{passCnt[0]?.c ?? 0}</dd>
          </div>
          <div className="py-5 lg:px-5">
            <dt className="text-xs text-subdued">Orders</dt>
            <dd className="font-serif text-3xl sm:text-4xl text-ink tabular-nums mt-1">{ordCnt[0]?.c ?? 0}</dd>
          </div>
          <div className="py-5 pl-4 lg:px-5">
            <dt className="text-xs text-subdued">Review items</dt>
            <dd className="font-serif text-3xl sm:text-4xl text-[#7A4E16] tabular-nums mt-1">{vCnt[0]?.c ?? 0}</dd>
          </div>
          <div className="py-5 col-span-2 lg:col-span-1 lg:pl-5">
            <dt className="text-xs text-subdued">Flagged scans</dt>
            <dd className="font-serif text-3xl sm:text-4xl text-terracotta tabular-nums mt-1">{flagCnt[0]?.c ?? 0}</dd>
          </div>
        </dl>

        <div className="space-y-4">
          <div className="pb-3 border-b border-border-stone flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-2xl sm:text-3xl text-ink">Recent audit trail</h2>
            <Link href="/admin/reports" className="text-xs text-ink border-b border-border-stone hover:border-ink">
              Open reports
            </Link>
          </div>
          <ul className="divide-y divide-border-stone border-b border-border-stone text-xs">
            {recentLogs.map((l) => (
              <li key={l.id} className="py-3.5 flex flex-wrap justify-between gap-2">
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
