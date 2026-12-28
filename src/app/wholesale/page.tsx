import Link from "next/link";
import { getPublicCrafts, getPublicDistricts, getAllWorkshopsWithCapacity } from "@/server/queries";
import { getSessionUser } from "@/lib/auth";
import { WholesaleRequestForm } from "@/features/wholesale/wholesale-request-form";

export default async function WholesalePage() {
  const [districts, crafts, workshops, user] = await Promise.all([
    getPublicDistricts(),
    getPublicCrafts(),
    getAllWorkshopsWithCapacity(),
    getSessionUser(),
  ]);

  const lucknowWorkshops = workshops.filter((w) => w.districtNameEn === "Lucknow");
  const lucknow = districts.find((d) => d.slug === "lucknow");
  const chikan = crafts.find((c) => c.slug === "chikankari");

  const clusterTotals = lucknowWorkshops.reduce(
    (acc, w) => {
      const slot = w.slots[0];
      const total = slot?.totalUnits ?? w.weeklyCapacityUnits;
      const committed = slot?.committedUnits ?? 0;
      return {
        total: acc.total + total,
        committed: acc.committed + committed,
        free: acc.free + Math.max(0, total - committed),
      };
    },
    { total: 0, committed: 0, free: 0 }
  );

  return (
    <section className="editorial-container py-10 sm:py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-ink/20">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs text-subdued">Wholesale sourcing · Capacity-aware intake</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">
            Source beyond a single workshop&apos;s limit.
          </h1>
        </div>
        <div className="flex items-center gap-6 text-xs tabular-nums shrink-0">
          <div>
            <span className="text-subdued block">Lucknow cluster / wk</span>
            <span className="text-base font-medium text-ink">{clusterTotals.total} pcs</span>
          </div>
          <div className="h-7 w-px bg-border-stone" aria-hidden="true" />
          <div>
            <span className="text-subdued block">Open this week</span>
            <span className="text-base font-medium text-forest">{clusterTotals.free} free</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-7">
          <p className="text-sm text-charcoal/85 leading-[1.65]">
            Submit your target quantity, material, budget, and delivery window. Our deterministic allocation engine checks committed production slots across eligible workshops and recommends a feasible split—preventing double booking.
          </p>

          {/* Operational Cluster Utilization Ledger */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-border-stone">
              <p className="text-xs font-medium text-ink">Current week cluster availability</p>
              <div className="flex items-center gap-3 text-[11px] text-subdued">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-forest" aria-hidden="true" />
                  Committed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-brass-soft" aria-hidden="true" />
                  Open
                </span>
              </div>
            </div>
            <div className="divide-y divide-border-stone">
              {lucknowWorkshops.map((w) => {
                const slot = w.slots[0];
                const total = slot?.totalUnits ?? w.weeklyCapacityUnits;
                const committed = slot?.committedUnits ?? 0;
                const free = Math.max(0, total - committed);
                const commPct = Math.min(100, Math.round((committed / Math.max(1, total)) * 100));
                return (
                  <div key={w.id} className="py-4 space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{w.nameEn}</p>
                        <p className="text-[11px] text-subdued">
                          {w.localityPublic} · ₹{Math.round(w.defaultWholesaleUnitPricePaise / 100)} / unit · {w.qualityTier}
                        </p>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <span className="text-sm font-semibold text-forest">{free} free</span>
                        <span className="text-[11px] text-subdued"> / {total}</span>
                      </div>
                    </div>
                    <div
                      className="h-2 w-full bg-brass-soft/45 flex overflow-hidden"
                      role="img"
                      aria-label={`${w.nameEn}: ${committed} committed, ${free} open of ${total} weekly pieces`}
                    >
                      <div className="h-full bg-forest transition-all" style={{ width: `${commPct}%` }} />
                      <div className="h-full bg-brass-soft flex-1" />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-subdued pt-2 border-t border-border-stone">
              Sample cluster baseline. Need to run and publish multi-workshop splits?{" "}
              <Link href="/demo" className="text-ink font-medium border-b border-border-stone hover:border-ink">
                Enter as Cooperative Manager
              </Link>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 lg:border-l lg:border-border-stone lg:pl-10">
          <WholesaleRequestForm
            crafts={crafts}
            districts={districts}
            isSignedIn={Boolean(user)}
            defaultCraftId={chikan?.id}
            defaultDistrictId={lucknow?.id}
          />
        </div>
      </div>
    </section>
  );
}
