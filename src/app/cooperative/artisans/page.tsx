import { redirect } from "next/navigation";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getAllWorkshopsWithCapacity } from "@/server/queries";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { COOP_NAV } from "@/lib/workspace-nav";
import { TrustBadge } from "@/components/ui/trust-badge";
import { formatInrExact } from "@/lib/money";

export default async function CooperativeArtisansPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/cooperative/artisans");
  if (!hasRole(user, ["COOPERATIVE", "ADMIN", "REVIEWER"])) redirect("/demo");

  const workshops = await getAllWorkshopsWithCapacity();

  return (
    <WorkspaceShell
      title="Workshops & capacity"
      subtitle="Directory of participating demonstration collectives with weekly output caps and finishing buffers."
      roleLabel="Cooperative Manager"
      user={user}
      navItems={COOP_NAV}
      currentPath="/cooperative/artisans"
    >
      <div className="overflow-x-auto border-t border-b border-border-stone">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-subdued border-b border-border-stone">
            <tr>
              <th className="py-3 pr-4 font-normal">Workshop</th>
              <th className="py-3 px-4 font-normal">District</th>
              <th className="py-3 px-4 font-normal">Tier</th>
              <th className="py-3 px-4 font-normal">Current week load</th>
              <th className="py-3 px-3 font-normal text-right">Unit rate</th>
              <th className="py-3 pl-4 font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-stone">
            {workshops.map((w) => {
              const s0 = w.slots[0];
              const total = s0?.totalUnits ?? w.weeklyCapacityUnits;
              const committed = s0?.committedUnits ?? 0;
              const pct = Math.min(100, Math.round((committed / Math.max(1, total)) * 100));
              return (
                <tr key={w.id} className="hover:bg-linen/30 transition-colors">
                  <td className="py-4 pr-4">
                    <span className="font-medium text-ink block">{w.nameEn}</span>
                    <span className="text-xs text-subdued">{w.localityPublic}</span>
                  </td>
                  <td className="py-4 px-4 text-xs text-charcoal">{w.districtNameEn}</td>
                  <td className="py-4 px-4 text-xs text-subdued">{w.qualityTier}</td>
                  <td className="py-4 px-4 min-w-[160px]">
                    <div className="flex justify-between text-[11px] tabular-nums mb-1">
                      <span className="text-ink">{committed} booked</span>
                      <span className="text-subdued">of {total} / wk</span>
                    </div>
                    <div className="h-1.5 w-full bg-brass-soft/45 overflow-hidden">
                      <div className="h-full bg-forest" style={{ width: `${pct}%` }} />
                    </div>
                  </td>
                  <td className="py-4 px-3 text-right tabular-nums text-ink">{formatInrExact(w.defaultWholesaleUnitPricePaise)}</td>
                  <td className="py-4 pl-4"><TrustBadge status={w.trustStatus} compact /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </WorkspaceShell>
  );
}
