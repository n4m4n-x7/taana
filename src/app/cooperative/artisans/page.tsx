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
      <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-linen/60 text-left text-xs text-subdued border-b border-border-stone">
            <tr>
              <th className="py-3 px-5 font-medium">Workshop</th>
              <th className="py-3 px-4 font-medium">District</th>
              <th className="py-3 px-4 font-medium">Tier</th>
              <th className="py-3 px-3 font-medium text-right">Weekly Cap</th>
              <th className="py-3 px-3 font-medium text-right">This Wk Committed</th>
              <th className="py-3 px-3 font-medium text-right">Unit Rate</th>
              <th className="py-3 px-5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-stone/70">
            {workshops.map((w) => {
              const s0 = w.slots[0];
              return (
                <tr key={w.id}>
                  <td className="py-3.5 px-5">
                    <span className="font-medium text-ink block">{w.nameEn}</span>
                    <span className="text-xs text-subdued">{w.localityPublic}</span>
                  </td>
                  <td className="py-3.5 px-4 text-xs">{w.districtNameEn}</td>
                  <td className="py-3.5 px-4 text-xs">{w.qualityTier}</td>
                  <td className="py-3.5 px-3 text-right tabular-nums">{s0?.totalUnits ?? w.weeklyCapacityUnits}</td>
                  <td className="py-3.5 px-3 text-right tabular-nums">{s0?.committedUnits ?? 0}</td>
                  <td className="py-3.5 px-3 text-right tabular-nums">{formatInrExact(w.defaultWholesaleUnitPricePaise)}</td>
                  <td className="py-3.5 px-5"><TrustBadge status={w.trustStatus} compact /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </WorkspaceShell>
  );
}
