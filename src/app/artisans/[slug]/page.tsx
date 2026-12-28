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
    <section className="editorial-container py-10 sm:py-16 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-5 overflow-hidden rounded-[10px] border border-border-stone bg-linen aspect-[4/3]">
          <img
            src={artisan.portraitImage || "/images/artisan-lucknow.jpg"}
            alt={artisan.publicName}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-subdued">
            <span className="text-brass font-medium uppercase tracking-[0.1em]">Artisan Profile · Fictional Sample</span>
            <span>·</span>
            <Link href={`/districts/${artisan.districtSlug}`} className="hover:text-forest underline underline-offset-4">
              {locale === "hi" ? artisan.districtNameHi : artisan.districtNameEn}
            </Link>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-tight">
            {artisan.publicDisplayConsent
              ? locale === "hi"
                ? artisan.publicNameHi
                : artisan.publicName
              : "Consented Collective Maker"}
          </h1>
          <p className="text-base font-medium text-forest">
            {locale === "hi" ? artisan.workshopNameHi : artisan.workshopNameEn} · {artisan.workshopLocality}
          </p>
          <p className="text-sm sm:text-base text-charcoal/85 leading-relaxed max-w-2xl">
            {locale === "hi" ? artisan.bioHi : artisan.bioEn}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <TrustBadge status={artisan.workshopTrust} locale={locale} />
            <span className="text-xs text-subdued">
              Speciality: {locale === "hi" ? artisan.specialityHi : artisan.specialityEn}
            </span>
          </div>
          <p className="text-xs text-subdued pt-2 border-t border-border-stone/80">
            Privacy notice: Personal telephone numbers, street addresses, and identity documents are never displayed on public maker or Craft Passport pages.
          </p>
          <div className="pt-2">
            <Button asChild variant="outline">
              <Link href="/wholesale">Request workshop capacity</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-6 border-t border-border-stone pt-10">
        <h2 className="font-serif text-3xl text-ink">Listed pieces</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`} className="group block space-y-2.5">
              <div className="aspect-[3/4] overflow-hidden rounded-[8px] border border-border-stone bg-linen">
                <img
                  src={p.primaryImage || "/images/noor-kurta.jpg"}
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
