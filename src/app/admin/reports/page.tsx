import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { qrScanEvents } from "@/db/schema";
import { getOrderMetricsSummary } from "@/server/queries";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ADMIN_NAV } from "@/lib/workspace-nav";
import { formatDateTime } from "@/lib/utils";
import { formatInrExact } from "@/lib/money";

export default async function AdminReportsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/reports");
  if (!hasRole(user, ["REVIEWER", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const [scans, metrics] = await Promise.all([
    db.select().from(qrScanEvents).orderBy(desc(qrScanEvents.scannedAt)).limit(30),
    getOrderMetricsSummary(),
  ]);

  return (
    <WorkspaceShell
      title="Scan & operational reports"
      subtitle="Live queries over PostgreSQL QR scan events and order status rollups (fictional demo records)."
      roleLabel={user.role === "ADMIN" ? "Administrator" : "Reviewer"}
      user={user}
      navItems={ADMIN_NAV}
      currentPath="/admin/reports"
    >
      <div className="space-y-8">
        <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
          <div className="p-5 border-b border-border-stone">
            <h2 className="font-serif text-2xl text-ink">Order rollup by stage</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-linen/60 text-left text-xs text-subdued border-b border-border-stone">
              <tr>
                <th className="py-2.5 px-5 font-medium">Stage</th>
                <th className="py-2.5 px-4 font-medium text-right">Orders</th>
                <th className="py-2.5 px-5 font-medium text-right">Merchandise Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-stone/70">
              {metrics.map((m) => (
                <tr key={m.status}>
                  <td className="py-3 px-5 text-xs font-medium text-ink">{m.status}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{m.count}</td>
                  <td className="py-3 px-5 text-right tabular-nums">{formatInrExact(Number(m.totalPaise))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
          <div className="p-5 border-b border-border-stone">
            <h2 className="font-serif text-2xl text-ink">Recent QR verification scans</h2>
          </div>
          <table className="w-full text-xs">
            <thead className="bg-linen/60 text-left text-subdued border-b border-border-stone">
              <tr>
                <th className="py-2.5 px-5 font-medium">Identifier</th>
                <th className="py-2.5 px-4 font-medium">Method</th>
                <th className="py-2.5 px-4 font-medium">Outcome</th>
                <th className="py-2.5 px-4 font-medium">Notes</th>
                <th className="py-2.5 px-5 font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-stone/70">
              {scans.map((s) => (
                <tr key={s.id} className={s.isSuspiciousReport ? "bg-terracotta/5" : ""}>
                  <td className="py-3 px-5 font-mono font-medium text-ink">{s.queriedPublicId}</td>
                  <td className="py-3 px-4">{s.method}</td>
                  <td className="py-3 px-4 font-medium">{s.outcome}</td>
                  <td className="py-3 px-4 text-subdued">{s.reportReason || "—"}</td>
                  <td className="py-3 px-5 tabular-nums text-subdued">{formatDateTime(s.scannedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WorkspaceShell>
  );
}
