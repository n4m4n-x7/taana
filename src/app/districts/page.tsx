import Link from "next/link";
import { getPublicDistricts } from "@/server/queries";
import { getLocale } from "@/i18n/server";

export default async function DistrictsPage() {
  const [districts, locale] = await Promise.all([getPublicDistricts(), getLocale()]);

  return (
    <section className="editorial-container py-10 sm:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-border-stone">
        <div className="lg:col-span-8 space-y-3">
          <p className="text-xs text-subdued">
            Uttar Pradesh · ODOP demonstration index
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-[1.03]">
            {locale === "hi" ? "आठ शिल्प जिले" : "Eight craft districts"}
          </h1>
          <p className="text-sm sm:text-[15px] text-subdued leading-relaxed max-w-2xl">
            Centered on Lucknow Chikankari, spanning seven secondary Uttar Pradesh districts cross-referenced against official ODOP and Indian GI Registry summaries. TAANA does not issue statutory GI tags.
          </p>
        </div>
        <div className="lg:col-span-4 lg:text-right text-xs text-subdued tabular-nums">
          {districts.length} districts ·{" "}
          {districts.reduce((acc, d) => acc + d.productCount, 0)} catalogue pieces
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-14">
        {districts.map((d, idx) => (
          <Link
            key={d.id}
            href={`/districts/${d.slug}`}
            className="group flex flex-col gap-3.5"
          >
            <div className="aspect-[3/4] overflow-hidden bg-linen">
              <img
                src={d.heroImage}
                alt={`${d.nameEn} — ${d.odopProductEn}`}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-subdued pt-0.5 border-b border-border-stone pb-2">
              <span className="tabular-nums">
                {String(idx + 1).padStart(2, "0")} · {d.region}
              </span>
              <span className="tabular-nums">
                {d.productCount} {locale === "hi" ? "उत्पाद" : d.productCount === 1 ? "piece" : "pieces"}
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-[26px] text-ink leading-tight group-hover:text-forest transition-colors">
                {locale === "hi" ? d.nameHi : d.nameEn}
              </h2>
              <p className="text-xs text-forest">
                {locale === "hi" ? d.odopProductHi : d.odopProductEn}
              </p>
            </div>
            <p className="text-xs text-subdued leading-relaxed line-clamp-2">
              {locale === "hi" ? d.summaryHi : d.summaryEn}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
