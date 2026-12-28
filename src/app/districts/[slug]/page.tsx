import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublicDistrictBySlug } from "@/server/queries";
import { getCurrencyPreference, getLocale } from "@/i18n/server";
import { formatMoneyFromPaise } from "@/lib/money";
import { TrustBadge } from "@/components/ui/trust-badge";
import { Button } from "@/components/ui/button";

export default async function DistrictDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, locale, currency] = await Promise.all([
    getPublicDistrictBySlug(slug),
    getLocale(),
    getCurrencyPreference(),
  ]);

  if (!data) notFound();
  const { district, workshops, products } = data;

  return (
    <section className="editorial-container py-8 sm:py-14 space-y-14">
      <div>
        <Link href="/districts" className="inline-flex items-center gap-1.5 text-xs text-subdued hover:text-forest mb-6">
          <ArrowLeft className="h-3.5 w-3.5" />
          All districts
        </Link>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-brass">
              {district.region} · Uttar Pradesh
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-tight">
              {locale === "hi" ? district.nameHi : district.nameEn}
            </h1>
            <p className="text-lg font-medium text-forest">
              {locale === "hi" ? district.odopProductHi : district.odopProductEn}
            </p>
            <p className="text-sm sm:text-base text-charcoal/85 leading-relaxed">
              {district.heritageContextEn}
            </p>
            {district.giReferenceNote && (
              <p className="text-xs text-subdued border-l-2 border-brass pl-3 leading-relaxed">
                {district.giReferenceNote}
              </p>
            )}
            <div className="pt-2">
              <Button asChild>
                <Link href={`/marketplace?district=${district.slug}`}>Filter marketplace to {district.nameEn}</Link>
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6 overflow-hidden rounded-[10px] border border-border-stone bg-linen aspect-[4/3]">
            <img
              src={district.heroImage}
              alt={`${district.nameEn} — ${district.odopProductEn}`}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Workshops */}
      <div className="space-y-6 border-t border-border-stone pt-10">
        <h2 className="font-serif text-3xl text-ink">Participating demonstration workshops</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workshops.map((w) => (
            <div key={w.id} className="rounded-[8px] border border-border-stone bg-white p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-2xl text-ink">{locale === "hi" ? w.nameHi : w.nameEn}</h3>
                  <p className="text-xs text-subdued">{w.localityPublic}</p>
                </div>
                <TrustBadge status={w.trustStatus} compact locale={locale} />
              </div>
              <p className="text-sm text-charcoal/85 leading-relaxed">
                {locale === "hi" ? w.storyHi : w.storyEn}
              </p>
              <div className="flex items-center gap-6 text-xs text-subdued pt-2 border-t border-border-stone/70">
                <span>Weekly capacity: <strong className="text-ink tabular-nums">{w.weeklyCapacityUnits} pcs</strong></span>
                <span>Tier: <strong className="text-ink">{w.qualityTier}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Products */}
      <div className="space-y-6 border-t border-border-stone pt-10">
        <h2 className="font-serif text-3xl text-ink">Pieces from {district.nameEn}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`} className="group block space-y-2.5">
              <div className="aspect-[3/4] overflow-hidden rounded-[8px] border border-border-stone bg-linen">
                <img
                  src={p.primaryImage || district.heroImage}
                  alt={p.nameEn}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-xl text-ink group-hover:text-forest truncate">
                  {locale === "hi" ? p.nameHi : p.nameEn}
                </h3>
                <span className="text-sm font-medium tabular-nums">
                  {formatMoneyFromPaise(p.retailPricePaise, currency)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
