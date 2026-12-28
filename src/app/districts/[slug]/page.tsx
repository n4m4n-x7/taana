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
        <Link href="/districts" className="inline-flex items-center gap-1.5 text-xs text-subdued hover:text-ink mb-8">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          All districts
        </Link>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
          <div className="lg:col-span-5 space-y-5 lg:pb-4">
            <p className="text-xs text-subdued">
              {district.region}, Uttar Pradesh
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-[1.02]">
              {locale === "hi" ? district.nameHi : district.nameEn}
            </h1>
            <p className="text-base text-forest">
              {locale === "hi" ? district.odopProductHi : district.odopProductEn}
            </p>
            <p className="text-sm sm:text-[15px] text-charcoal/85 leading-[1.7]">
              {district.heritageContextEn}
            </p>
            {district.giReferenceNote && (
              <p className="text-xs text-subdued border-l border-brass pl-3.5 leading-relaxed">
                {district.giReferenceNote}
              </p>
            )}
            <div className="pt-2">
              <Button asChild>
                <Link href={`/marketplace?district=${district.slug}`}>
                  Explore {district.nameEn} pieces ({products.length})
                </Link>
              </Button>
            </div>
          </div>
          <div className="lg:col-span-7 overflow-hidden bg-linen aspect-[4/3]">
            <img
              src={district.heroImage}
              alt={`${district.nameEn} — ${district.odopProductEn}`}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Workshops */}
      <div className="space-y-6 border-t border-border-stone pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-ink/20">
          <h2 className="font-serif text-3xl text-ink">Participating demonstration workshops</h2>
          <span className="text-xs text-subdued tabular-nums">{workshops.length} listed</span>
        </div>
        <div className="divide-y divide-border-stone">
          {workshops.map((w) => (
            <div key={w.id} className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
              <div className="md:col-span-4 space-y-1">
                <h3 className="font-serif text-2xl text-ink leading-tight">{locale === "hi" ? w.nameHi : w.nameEn}</h3>
                <p className="text-xs text-subdued">{w.localityPublic}</p>
                <div className="pt-1">
                  <TrustBadge status={w.trustStatus} compact locale={locale} />
                </div>
              </div>
              <p className="md:col-span-5 text-sm text-charcoal/85 leading-relaxed">
                {locale === "hi" ? w.storyHi : w.storyEn}
              </p>
              <dl className="md:col-span-3 flex md:flex-col md:items-end justify-between gap-2 text-xs">
                <div className="md:text-right">
                  <dt className="text-subdued">Weekly capacity</dt>
                  <dd className="text-sm font-medium text-ink tabular-nums mt-0.5">{w.weeklyCapacityUnits} pcs</dd>
                </div>
                <div className="md:text-right">
                  <dt className="text-subdued">Tier</dt>
                  <dd className="text-sm text-ink mt-0.5">{w.qualityTier}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>

      {/* Products */}
      <div className="space-y-8 border-t border-border-stone pt-12">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-3xl text-ink">Pieces from {district.nameEn}</h2>
          <Link href={`/marketplace?district=${district.slug}`} className="text-xs text-ink border-b border-ink pb-0.5 hover:text-forest hover:border-forest">
            View in catalogue
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {products.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`} className="group block space-y-3">
              <div className="aspect-[3/4] overflow-hidden bg-linen">
                <img
                  src={p.primaryImage || district.heroImage}
                  alt={p.nameEn}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-[21px] text-ink group-hover:text-forest truncate">
                  {locale === "hi" ? p.nameHi : p.nameEn}
                </h3>
                <span className="text-sm text-ink tabular-nums shrink-0">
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
