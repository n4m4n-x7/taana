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

  return (
    <section className="editorial-container py-10 sm:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-terracotta">
              Capacity-Aware Wholesale
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
              Source beyond a single workshop&apos;s limit.
            </h1>
            <p className="text-sm sm:text-base text-charcoal/85 leading-relaxed">
              Submit your target quantity, material, budget, and delivery date. Our deterministic allocation engine checks committed production slots across eligible workshops and recommends a feasible split—preventing double booking.
            </p>
          </div>

          <div className="rounded-[10px] border border-border-stone bg-white overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-border-stone">
              <p className="text-xs text-subdued">Lucknow Chikankari cluster baseline (sample)</p>
              <p className="font-serif text-xl text-ink">Current week net availability</p>
            </div>
            <div className="divide-y divide-border-stone/70 text-sm">
              {lucknowWorkshops.map((w) => {
                const slot = w.slots[0];
                const total = slot?.totalUnits ?? w.weeklyCapacityUnits;
                const committed = slot?.committedUnits ?? 0;
                const free = Math.max(0, total - committed);
                return (
                  <div key={w.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink">{w.nameEn}</p>
                      <p className="text-xs text-subdued">
                        {w.localityPublic} · ₹{Math.round(w.defaultWholesaleUnitPricePaise / 100)} / unit · {w.qualityTier}
                      </p>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <p className="text-sm font-semibold text-forest">{free} free</p>
                      <p className="text-[11px] text-subdued">of {total} / wk</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="px-5 py-3 bg-linen/50 text-[11px] text-subdued border-t border-border-stone">
              Need to review and publish allocations?{" "}
              <Link href="/demo" className="text-forest font-medium underline underline-offset-4">
                Enter as Cooperative Manager
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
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
