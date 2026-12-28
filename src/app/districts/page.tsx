import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicDistricts } from "@/server/queries";
import { getLocale } from "@/i18n/server";

export default async function DistrictsPage() {
  const [districts, locale] = await Promise.all([getPublicDistricts(), getLocale()]);

  return (
    <section className="editorial-container py-10 sm:py-16 space-y-10">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-brass">
          Uttar Pradesh · ODOP Demonstration
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-tight">
          {locale === "hi" ? "आठ शिल्प जिले" : "Eight craft districts"}
        </h1>
        <p className="text-sm sm:text-base text-subdued leading-relaxed">
          Centered on Lucknow Chikankari, spanning seven secondary Uttar Pradesh districts cross-referenced against official ODOP and Indian GI Registry summaries. TAANA does not issue statutory GI tags.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {districts.map((d) => (
          <Link
            key={d.id}
            href={`/districts/${d.slug}`}
            className="group rounded-[8px] border border-border-stone bg-white overflow-hidden flex flex-col"
          >
            <div className="aspect-[3/4] overflow-hidden bg-linen">
              <img
                src={d.heroImage}
                alt={`${d.nameEn} — ${d.odopProductEn}`}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-[11px] text-subdued mb-1">
                  <span>{d.region}</span>
                  <span>{d.productCount} pieces</span>
                </div>
                <h2 className="font-serif text-2xl text-ink group-hover:text-forest transition-colors">
                  {locale === "hi" ? d.nameHi : d.nameEn}
                </h2>
                <p className="text-xs font-medium text-forest mt-0.5">
                  {locale === "hi" ? d.odopProductHi : d.odopProductEn}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-charcoal group-hover:text-terracotta">
                Explore district <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
