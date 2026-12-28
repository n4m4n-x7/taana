import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/db";
import { orderAllocations, wholesaleRequests, workshops } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { BUYER_NAV } from "@/lib/workspace-nav";
import { formatInrExact } from "@/lib/money";
import { formatShortDate } from "@/lib/utils";

export default async function BuyerQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;

  const db = await getDb();
  const [reqRow] = await db.select().from(wholesaleRequests).where(eq(wholesaleRequests.id, id)).limit(1);
  if (!reqRow) notFound();
  if (reqRow.buyerUserId !== user.id && !["COOPERATIVE", "ADMIN", "REVIEWER"].includes(user.role)) {
    notFound();
  }

  const allocs = await db
    .select({
      allocation: orderAllocations,
      workshopNameEn: workshops.nameEn,
      locality: workshops.localityPublic,
    })
    .from(orderAllocations)
    .innerJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
    .where(eq(orderAllocations.wholesaleRequestId, reqRow.id));

  return (
    <WorkspaceShell
      title={reqRow.requestCode}
      subtitle={reqRow.title}
      roleLabel="Buyer"
      user={user}
      navItems={BUYER_NAV}
      currentPath="/buyer/quotes"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-[8px] border border-border-stone bg-white p-4">
            <p className="text-xs text-subdued">Quantity</p>
            <p className="font-serif text-3xl text-ink tabular-nums">{reqRow.quantity} pcs</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-4">
            <p className="text-xs text-subdued">Unit budget</p>
            <p className="font-serif text-3xl text-ink tabular-nums">{formatInrExact(reqRow.maxUnitBudgetPaise)}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-4">
            <p className="text-xs text-subdued">Requested by</p>
            <p className="text-sm font-medium text-ink mt-2">{formatShortDate(reqRow.requestedByDate)}</p>
          </div>
          <div className="rounded-[8px] border border-border-stone bg-white p-4">
            <p className="text-xs text-subdued">Status</p>
            <p className="text-sm font-medium text-forest mt-2">{reqRow.status.replace(/_/g, " ")}</p>
          </div>
        </div>

        {reqRow.shortfallUnits > 0 && (
          <div className="rounded-[8px] border border-terracotta/30 bg-terracotta/5 p-5 text-sm text-terracotta">
            Capacity shortfall: <strong>{reqRow.shortfallUnits} units</strong> could not fit before {formatShortDate(reqRow.requestedByDate)}.{" "}
            {reqRow.earliestFeasibleDate && `Earliest feasible full-order date: ${formatShortDate(reqRow.earliestFeasibleDate)}.`}
          </div>
        )}

        <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
          <div className="p-5 border-b border-border-stone">
            <h2 className="font-serif text-2xl text-ink">Proposed / accepted workshop allocations</h2>
          </div>
          {allocs.length === 0 ? (
            <p className="p-6 text-sm text-subdued">
              No allocation published yet. Switch to <Link href="/demo" className="text-forest underline">Cooperative Manager</Link> to compute and publish an allocation plan.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-linen/60 text-left text-xs text-subdued">
                <tr>
                  <th className="py-3 px-5 font-medium">Workshop</th>
                  <th className="py-3 px-4 font-medium text-right">Units</th>
                  <th className="py-3 px-4 font-medium text-right">Unit price</th>
                  <th className="py-3 px-4 font-medium">Est. completion</th>
                  <th className="py-3 px-5 font-medium">Acceptance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-stone/70">
                {allocs.map(({ allocation, workshopNameEn, locality }) => (
                  <tr key={allocation.id}>
                    <td className="py-3.5 px-5">
                      <span className="font-medium text-ink block">{workshopNameEn}</span>
                      <span className="text-xs text-subdued">{locality}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium">{allocation.allocatedUnits}</td>
                    <td className="py-3.5 px-4 text-right tabular-nums">{formatInrExact(allocation.unitPricePaise)}</td>
                    <td className="py-3.5 px-4 text-xs">{formatShortDate(allocation.estimatedCompletionDate)}</td>
                    <td className="py-3.5 px-5 text-xs">{allocation.status.replace(/_/g, " ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
