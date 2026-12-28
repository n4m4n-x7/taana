import Link from "next/link";
import { getPublicDistricts, getPublicProducts, getPublicArtisanBySlug } from "@/server/queries";
import { getCurrencyPreference, getDictionary, getLocale } from "@/i18n/server";
import { formatMoneyFromPaise } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { DistrictExplorer } from "@/features/home/district-explorer";

export default async function HomePage() {
  const [locale, currency, districts, featuredRes, storyData] = await Promise.all([
    getLocale(),
    getCurrencyPreference(),
    getPublicDistricts(),
    getPublicProducts({ limit: 6 }),
    getPublicArtisanBySlug("rukhsana-bano"),
  ]);

  const dict = await getDictionary(locale);
  const featured = featuredRes.items.slice(0, 6);

  return (
    <div>
      {/* Hero — Asymmetric Editorial Plate */}
      <section className="editorial-container pt-6 pb-16 sm:pt-8 lg:pt-14 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-14 items-end">
          <div className="lg:col-span-5 space-y-5 lg:space-y-8 pb-0 lg:pb-8">
            <h1
              className={
                locale === "hi"
                  ? "text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.18] tracking-normal font-medium text-ink"
                  : "font-serif text-[44px] sm:text-[62px] lg:text-[78px] leading-[0.96] tracking-[-0.03em] text-ink"
              }
            >
              {dict.hero.headlineLine1}
              <br />
              {dict.hero.headlineLine2}
            </h1>
            <p className="text-[14px] sm:text-base text-charcoal/80 leading-[1.6] max-w-sm">
              {dict.hero.subcopy}
            </p>
            <div className="flex flex-row flex-wrap items-center gap-3 pt-0.5">
              <Button asChild size="lg" className="px-5 sm:px-7">
                <Link href="/marketplace">{dict.hero.ctaPrimary}</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="px-5 sm:px-7">
                <Link href="/verify">{dict.hero.ctaSecondary}</Link>
              </Button>
            </div>
            <div className="pt-4 lg:pt-6 border-t border-border-stone flex flex-wrap items-center gap-x-7 gap-y-2 text-[13px]">
              <Link
                href="/demo"
                className="text-terracotta hover:underline underline-offset-4"
              >
                {locale === "hi" ? "150-सेकंड डेमो टूर" : "150-second judge demo"}
              </Link>
              <Link
                href="/wholesale"
                className="text-subdued hover:text-ink transition-colors"
              >
                {locale === "hi" ? "थोक क्षमता आवंटन" : "Wholesale allocation"}
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-7">
            <div className="overflow-hidden bg-linen aspect-[4/3] sm:aspect-[16/10] lg:aspect-[6/5] w-full">
              <img
                src="/images/hero-chikankari.jpg"
                alt="Artisan hands embroidering white Lucknow Chikankari floral motifs over sage-green handloom cotton"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <figcaption className="mt-2.5 text-[11px] text-subdued flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span>{dict.hero.caption}</span>
              <span className="tabular-nums">26.84° N, 80.94° E</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 01 — Featured Collection */}
      <section className="border-t border-border-stone py-20 lg:py-28">
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14">
            <div className="lg:col-span-1 text-[11px] tabular-nums text-subdued lg:pb-2">01</div>
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">
                {dict.home.featuredTitle}
              </h2>
              <p className="text-sm sm:text-[15px] text-subdued max-w-lg leading-relaxed">
                {dict.home.featuredSubtitle}
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                href="/marketplace"
                className="inline-block text-sm text-ink border-b border-ink pb-0.5 hover:text-forest hover:border-forest transition-colors"
              >
                {dict.home.viewAll}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {featured.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="group block space-y-3.5"
              >
                <div className="overflow-hidden bg-linen aspect-[3/4]">
                  <img
                    src={item.primaryImage || "/images/noor-kurta.jpg"}
                    alt={locale === "hi" ? item.nameHi : item.nameEn}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-4 pt-0.5">
                  <div className="min-w-0">
                    <h3 className="font-serif text-[22px] text-ink leading-snug group-hover:text-forest transition-colors truncate">
                      {locale === "hi" ? item.nameHi : item.nameEn}
                    </h3>
                    <p className="text-xs text-subdued mt-0.5">
                      {locale === "hi" ? item.districtNameHi : item.districtNameEn} ·{" "}
                      {locale === "hi" ? item.artisanPublicNameHi : item.artisanPublicName}
                    </p>
                  </div>
                  <span className="text-sm text-ink tabular-nums shrink-0">
                    {formatMoneyFromPaise(item.retailPricePaise, currency)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 02 — Eight Districts Index */}
      <section className="border-t border-border-stone py-20 lg:py-28">
        <div className="editorial-container space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-1 text-[11px] tabular-nums text-subdued lg:pb-2">02</div>
            <div className="lg:col-span-8 space-y-3">
              <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">
                {dict.home.districtsTitle}
              </h2>
              <p className="text-sm sm:text-[15px] text-subdued max-w-xl leading-relaxed">
                {dict.home.districtsSubtitle}
              </p>
            </div>
          </div>
          <DistrictExplorer districts={districts} locale={locale} />
        </div>
      </section>

      {/* 03 — Craft Passport Archival Plate */}
      <section className="bg-ink text-ivory py-24 lg:py-32">
        <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-7 space-y-8">
            <span className="text-[11px] tabular-nums text-ivory/50 block">03 — Craft Passport</span>
            <h2 className="font-serif text-4xl sm:text-[54px] text-ivory leading-[1.02] max-w-xl">
              {dict.home.passportTitle}
            </h2>
            <p className="text-[15px] text-ivory/75 leading-[1.65] max-w-lg">
              {dict.home.passportSubtitle}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-6 border-t border-ivory/15">
              <div className="space-y-2">
                <p className="text-xs font-medium text-ivory">Self-declared</p>
                <p className="text-xs text-ivory/65 leading-relaxed">
                  Workshop records raw material, stitch stages, and wash dates directly.
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-ivory">Cooperative reviewed</p>
                <p className="text-xs text-ivory/65 leading-relaxed">
                  Batch notes audited by a cooperative desk with preserved history.
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-ivory">Independently verified</p>
                <p className="text-xs text-ivory/65 leading-relaxed">
                  Supporting files chained via append-only SHA-256 and HMAC checks.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Button asChild variant="accent" size="lg">
                <Link href="/passport/LKO-CHK-2026-0042">{dict.home.passportCta}</Link>
              </Button>
              <Link
                href="/verify"
                className="text-sm text-ivory/85 border-b border-ivory/40 pb-0.5 hover:border-ivory hover:text-white transition-colors"
              >
                {dict.nav.verify}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-ivory text-ink p-8 sm:p-10 space-y-6 max-w-sm lg:ml-auto">
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-border-stone">
                <span className="font-mono text-xs tracking-[0.02em] text-ink">LKO-CHK-2026-0042</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-forest">
                  <span className="h-1.5 w-1.5 rounded-full bg-brass" aria-hidden="true" />
                  Reviewed
                </span>
              </div>
              <div className="flex items-center justify-center py-4 bg-white">
                <img
                  src="/api/passports/LKO-CHK-2026-0042/qr"
                  alt="Scannable QR code for sample Craft Passport LKO-CHK-2026-0042"
                  className="h-44 w-44"
                />
              </div>
              <div className="space-y-1 pt-4 border-t border-border-stone">
                <p className="font-serif text-[22px] text-ink leading-tight">
                  Gulnaar Hand-Embroidered Kurta
                </p>
                <p className="text-xs text-subdued">Nazaakat Chikankari Collective · Chowk, Lucknow</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — Maker Story */}
      {storyData && (
        <section className="py-20 lg:py-28 border-b border-border-stone">
          <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 overflow-hidden bg-linen aspect-[4/3]">
              <img
                src={storyData.artisan.portraitImage || "/images/artisan-lucknow.jpg"}
                alt="Master artisan Rukhsana Bano in a Lucknow veranda (fictional demonstration portrait)"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 lg:col-start-8 space-y-6">
              <span className="text-[11px] tabular-nums text-subdued block">04 — {dict.home.makerStoryLabel}</span>
              <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">
                {locale === "hi" ? storyData.artisan.publicNameHi : storyData.artisan.publicName}
              </h2>
              <p className="text-sm text-forest">
                {storyData.artisan.workshopNameEn} · {storyData.artisan.workshopLocality}
              </p>
              <p className="text-[15px] text-charcoal/85 leading-[1.7]">
                {locale === "hi" ? storyData.artisan.bioHi : storyData.artisan.bioEn}
              </p>
              <p className="text-xs text-subdued pt-2 border-t border-border-stone">
                {storyData.artisan.yearsOfPractice} years of practice (sample) · Weekly capacity{" "}
                <span className="tabular-nums text-ink">{storyData.artisan.weeklyCapacityUnits} pcs</span>
              </p>
              <div className="pt-1">
                <Link
                  href={`/artisans/${storyData.artisan.slug}`}
                  className="inline-block text-sm font-medium text-ink border-b border-ink pb-0.5 hover:text-forest hover:border-forest transition-colors"
                >
                  {dict.home.makerStoryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 05 — Capacity-Aware Wholesale Ledger */}
      <section className="py-20 lg:py-28">
        <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 space-y-6">
            <span className="text-[11px] tabular-nums text-subdued block">05 — Wholesale Engine</span>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">
              {dict.home.wholesaleTitle}
            </h2>
            <p className="text-[15px] text-charcoal/80 leading-[1.65]">
              {dict.home.wholesaleSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Button asChild size="lg">
                <Link href="/wholesale">{dict.home.wholesaleCta}</Link>
              </Button>
              <Link
                href="/demo"
                className="text-sm text-subdued hover:text-ink transition-colors"
              >
                Cooperative view
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-ink">
              <div>
                <p className="font-serif text-[26px] text-ink leading-tight">
                  London boutique order — 60 kurtas
                </p>
                <p className="text-xs text-subdued mt-1">
                  Sample distributed fulfilment across four Lucknow workshops
                </p>
              </div>
              <span className="text-xs text-forest tabular-nums">
                42 done · 12 QA · 6 in work
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border-stone text-left text-xs text-subdued">
                  <tr>
                    <th className="py-3.5 pr-4 font-normal">Workshop</th>
                    <th className="py-3.5 px-4 font-normal">Area</th>
                    <th className="py-3.5 px-4 font-normal text-right">Weekly cap</th>
                    <th className="py-3.5 px-4 font-normal text-right">Share</th>
                    <th className="py-3.5 pl-4 font-normal text-right">Unit rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-stone text-charcoal">
                  <tr>
                    <td className="py-4 pr-4 text-ink">Nazaakat Chikankari Collective</td>
                    <td className="py-4 px-4 text-subdued">Chowk</td>
                    <td className="py-4 px-4 text-right tabular-nums">8 / wk</td>
                    <td className="py-4 px-4 text-right tabular-nums text-ink font-medium">20 pcs</td>
                    <td className="py-4 pl-4 text-right tabular-nums">₹2,150</td>
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 text-ink">Kaiserbagh Taanka Guild</td>
                    <td className="py-4 px-4 text-subdued">Kaiserbagh</td>
                    <td className="py-4 px-4 text-right tabular-nums">6 / wk</td>
                    <td className="py-4 px-4 text-right tabular-nums text-ink font-medium">14 pcs</td>
                    <td className="py-4 pl-4 text-right tabular-nums">₹2,250</td>
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 text-ink">Aminabad Bakhiya House</td>
                    <td className="py-4 px-4 text-subdued">Aminabad</td>
                    <td className="py-4 px-4 text-right tabular-nums">5 / wk</td>
                    <td className="py-4 px-4 text-right tabular-nums text-ink font-medium">12 pcs</td>
                    <td className="py-4 pl-4 text-right tabular-nums">₹2,320</td>
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 text-ink">Gomti Shadow-Work Studio</td>
                    <td className="py-4 px-4 text-subdued">Husainabad</td>
                    <td className="py-4 px-4 text-right tabular-nums">9 / wk</td>
                    <td className="py-4 px-4 text-right tabular-nums text-ink font-medium">14 pcs</td>
                    <td className="py-4 pl-4 text-right tabular-nums">₹2,420</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="pt-4 text-xs text-subdued">
              Computed deterministically from weekly capacity, committed units, and finishing buffers — never by an LLM.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
