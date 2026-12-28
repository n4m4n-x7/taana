import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicArtisanBySlug } from "@/server/queries";
import { getCurrencyPreference, getLocale } from "@/i18n/server";
import { formatMoneyFromPaise } from "@/lib/money";
import { TrustBadge } from "@/components/ui/trust-badge";
import { Button } from "@/components/ui/button";

export default async function ArtisanProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, locale, currency] = await Promise.all([
    getPublicArtisanBySlug(slug),
    getLocale(),
    getCurrencyPreference(),
  ]);

  if (!data) notFound();
  const { artisan, products } = data;

  return (
    <section className="editorial-container py-10 sm:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className="lg:col-span-6 overflow-hidden bg-linen aspect-[4/3]">
          <img
            src={artisan.portraitImage || "/images/artisan-lucknow.jpg"}
            alt={artisan.publicName}
            className="h-full w-full object-cover object-top"
          />
        </div>
        <div className="lg:col-span-5 lg:col-start-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-subdued">
            <span>Maker profile · Fictional sample</span>
            <span>·</span>
            <Link href={`/districts/${artisan.districtSlug}`} className="text-ink border-b border-border-stone hover:border-ink">
              {locale === "hi" ? artisan.districtNameHi : artisan.districtNameEn}
            </Link>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-[1.02]">
            {artisan.publicDisplayConsent
              ? locale === "hi"
                ? artisan.publicNameHi
                : artisan.publicName
              : "Consented Collective Maker"}
          </h1>
          <p className="text-sm text-forest">
            {locale === "hi" ? artisan.workshopNameHi : artisan.workshopNameEn} · {artisan.workshopLocality}
          </p>
          <p className="text-sm sm:text-[15px] text-charcoal/85 leading-[1.7]">
            {locale === "hi" ? artisan.bioHi : artisan.bioEn}
          </p>
          <dl className="divide-y divide-border-stone border-t border-b border-border-stone text-xs">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-subdued">Verification state</dt>
              <dd><TrustBadge status={artisan.workshopTrust} locale={locale} /></dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-subdued">Speciality</dt>
              <dd className="text-ink text-right">{locale === "hi" ? artisan.specialityHi : artisan.specialityEn}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-subdued">Weekly capacity (sample)</dt>
              <dd className="text-ink tabular-nums">{artisan.weeklyCapacityUnits} pcs</dd>
            </div>
          </dl>
          <p className="text-[11px] text-subdued leading-relaxed">
            Personal telephone numbers, street addresses, and identity documents are never displayed on public maker or Craft Passport pages.
          </p>
          <div className="pt-1">
            <Button asChild variant="outline">
              <Link href="/wholesale">Request workshop capacity</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-8 border-t border-border-stone pt-12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl text-ink">Listed pieces</h2>
          <span className="text-xs text-subdued tabular-nums">{products.length} pieces</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {products.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`} className="group block space-y-3">
              <div className="aspect-[3/4] overflow-hidden bg-linen">
                <img
                  src={p.primaryImage || "/images/noor-kurta.jpg"}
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
