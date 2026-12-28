import Link from "next/link";
import { ArrowRight, QrCode, ShieldCheck, Layers } from "lucide-react";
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
      {/* 1. Asymmetric Editorial Hero */}
      <section className="editorial-container pt-8 pb-16 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-7 max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-brass">
              {locale === "hi" ? "उत्तर प्रदेश · एक जिला एक उत्पाद" : "Uttar Pradesh · One District One Product"}
            </p>
            <h1 className="font-serif text-[52px] sm:text-[68px] lg:text-[76px] leading-[0.98] tracking-[-0.025em] text-ink">
              {dict.hero.headlineLine1}
              <br />
              <span className="italic text-forest">{dict.hero.headlineLine2}</span>
            </h1>
            <p className="text-base sm:text-lg text-charcoal/85 leading-relaxed max-w-md">
              {dict.hero.subcopy}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button asChild size="lg">
                <Link href="/marketplace">
                  {dict.hero.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/verify">
                  <QrCode className="h-4 w-4" />
                  {dict.hero.ctaSecondary}
                </Link>
              </Button>
            </div>
            <div className="pt-4 border-t border-border-stone/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-subdued">
              <Link href="/demo" className="text-terracotta font-medium hover:underline underline-offset-4">
                {locale === "hi" ? "150-सेकंड डेमो टूर शुरू करें →" : "Launch 150-second judge demo →"}
              </Link>
              <Link href="/wholesale" className="hover:text-forest transition-colors">
                {locale === "hi" ? "थोक क्षमता आवंटन देखें" : "Explore wholesale allocation"}
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-6">
            <div className="overflow-hidden rounded-[10px] border border-border-stone bg-linen aspect-[4/5] max-h-[680px] w-full">
              <img
                src="/images/hero-chikankari.jpg"
                alt="Artisan hands embroidering white Lucknow Chikankari floral motifs over sage-green handloom cotton"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-3 text-xs text-subdued flex items-center justify-between gap-4">
              <span>{dict.hero.caption}</span>
              <span className="shrink-0 tabular-nums text-charcoal/70">26.84° N, 80.94° E</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2. Featured Collection — Photography-First Grid */}
      <section className="border-t border-border-stone bg-white/55 py-16 lg:py-24">
        <div className="editorial-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-serif text-3xl sm:text-5xl text-ink leading-tight">
                {dict.home.featuredTitle}
              </h2>
              <p className="text-sm sm:text-base text-subdued leading-relaxed">
                {dict.home.featuredSubtitle}
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-terracotta transition-colors shrink-0"
            >
              {dict.home.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
            {featured.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="group block space-y-3"
              >
                <div className="overflow-hidden rounded-[8px] border border-border-stone bg-linen aspect-[3/4]">
                  <img
                    src={item.primaryImage || "/images/noor-kurta.jpg"}
                    alt={locale === "hi" ? item.nameHi : item.nameEn}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-4 pt-1">
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl text-ink leading-snug group-hover:text-forest transition-colors truncate">
                      {locale === "hi" ? item.nameHi : item.nameEn}
                    </h3>
                    <p className="text-xs text-subdued mt-0.5">
                      {locale === "hi" ? item.districtNameHi : item.districtNameEn} ·{" "}
                      {locale === "hi" ? item.artisanPublicNameHi : item.artisanPublicName}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-ink tabular-nums shrink-0">
                    {formatMoneyFromPaise(item.retailPricePaise, currency)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive District Discovery */}
      <section className="border-t border-border-stone py-16 lg:py-24">
        <div className="editorial-container space-y-10">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-serif text-3xl sm:text-5xl text-ink leading-tight">
              {dict.home.districtsTitle}
            </h2>
            <p className="text-sm sm:text-base text-subdued leading-relaxed">
              {dict.home.districtsSubtitle}
            </p>
          </div>
          <DistrictExplorer districts={districts} locale={locale} />
        </div>
      </section>

      {/* 4. Craft Passport Editorial Feature Band */}
      <section className="bg-forest text-ivory py-16 lg:py-24">
        <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-brass-soft">
              {locale === "hi" ? "मुख्य नवाचार · क्राफ्ट पासपोर्ट" : "Core Capability · Craft Passport"}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-ivory leading-[1.05]">
              {dict.home.passportTitle}
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-xl">
              {dict.home.passportSubtitle}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-ivory/15">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-brass-soft">01 · Self-declared</p>
                <p className="text-xs text-ivory/75 leading-relaxed">
                  Workshop logs raw material, embroidery, and wash dates directly.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-brass-soft">02 · Cooperative reviewed</p>
                <p className="text-xs text-ivory/75 leading-relaxed">
                  Batch notes checked by a cooperative desk with audit history.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-brass-soft">03 · Independently verified</p>
                <p className="text-xs text-ivory/75 leading-relaxed">
                  Evidence files checked via append-only hash-chained events.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild variant="accent" size="lg">
                <Link href="/passport/LKO-CHK-2026-0042">
                  {dict.home.passportCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-ivory/40 text-ivory hover:bg-ivory/10 hover:text-ivory"
              >
                <Link href="/verify">{dict.nav.verify}</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[10px] border border-ivory/20 bg-ivory text-charcoal p-6 sm:p-8 space-y-5 max-w-sm lg:ml-auto">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.1em] text-subdued">Craft Passport</p>
                  <p className="font-mono text-sm font-semibold text-ink mt-1">LKO-CHK-2026-0042</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#E6F1ED] text-forest px-2 py-1 text-[11px] font-medium">
                  <ShieldCheck className="h-3 w-3" />
                  Reviewed
                </span>
              </div>
              <div className="flex items-center justify-center rounded-[8px] border border-border-stone bg-white p-4">
                <img
                  src="/api/passports/LKO-CHK-2026-0042/qr"
                  alt="Scannable QR code for sample Craft Passport LKO-CHK-2026-0042"
                  className="h-44 w-44"
                />
              </div>
              <div className="space-y-1 text-xs border-t border-border-stone pt-4">
                <p className="font-serif text-lg text-ink">Gulnaar Hand-Embroidered Kurta</p>
                <p className="text-subdued">Nazaakat Chikankari Collective · Chowk, Lucknow</p>
                <p className="text-[11px] text-subdued pt-1">
                  8 append-only provenance steps · HMAC hash-chain integrity check
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Authentic Workshop Story */}
      {storyData && (
        <section className="py-16 lg:py-24 border-b border-border-stone">
          <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 overflow-hidden rounded-[10px] border border-border-stone bg-linen aspect-[4/3]">
              <img
                src={storyData.artisan.portraitImage || "/images/artisan-lucknow.jpg"}
                alt="Master artisan Rukhsana Bano in a Lucknow veranda (fictional demonstration portrait)"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-5 max-w-lg">
              <p className="text-xs font-medium tracking-[0.12em] uppercase text-brass">
                {dict.home.makerStoryLabel}
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-ink leading-tight">
                {locale === "hi" ? storyData.artisan.publicNameHi : storyData.artisan.publicName}
              </h2>
              <p className="text-sm font-medium text-forest">
                {storyData.artisan.workshopNameEn} · {storyData.artisan.workshopLocality}
              </p>
              <p className="text-sm sm:text-base text-charcoal/85 leading-relaxed">
                {locale === "hi" ? storyData.artisan.bioHi : storyData.artisan.bioEn}
              </p>
              <p className="text-xs text-subdued">
                {storyData.artisan.yearsOfPractice} years of practice (sample) · Weekly capacity{" "}
                <span className="tabular-nums text-ink font-medium">
                  {storyData.artisan.weeklyCapacityUnits} pieces
                </span>
              </p>
              <div className="pt-2">
                <Button asChild variant="outline">
                  <Link href={`/artisans/${storyData.artisan.slug}`}>
                    {dict.home.makerStoryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Capacity-Aware Wholesale Buying Experience */}
      <section className="py-16 lg:py-24 bg-linen/45">
        <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-terracotta inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              {locale === "hi" ? "थोक नवाचार" : "Differentiating Engine"}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink leading-tight">
              {dict.home.wholesaleTitle}
            </h2>
            <p className="text-sm sm:text-base text-charcoal/85 leading-relaxed">
              {dict.home.wholesaleSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg">
                <Link href="/wholesale">
                  {dict.home.wholesaleCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="subtle" size="lg">
                <Link href="/demo">Open cooperative view</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[10px] border border-border-stone bg-white overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-border-stone flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-subdued">Example distributed fulfilment · Sample record</p>
                <p className="font-serif text-2xl text-ink mt-0.5">
                  London boutique order — 60 Chikankari kurtas
                </p>
              </div>
              <span className="text-xs font-medium text-forest bg-[#E6F1ED] px-2.5 py-1 rounded-[6px] tabular-nums">
                42 done · 12 QA · 6 in work
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-linen/60 text-left text-xs text-subdued">
                  <tr>
                    <th className="py-3 px-5 font-medium">Workshop</th>
                    <th className="py-3 px-4 font-medium">Area</th>
                    <th className="py-3 px-4 font-medium text-right">Weekly Cap</th>
                    <th className="py-3 px-4 font-medium text-right">Share</th>
                    <th className="py-3 px-5 font-medium text-right">Unit Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-stone/70 text-charcoal">
                  <tr>
                    <td className="py-3.5 px-5 font-medium text-ink">Nazaakat Chikankari Collective</td>
                    <td className="py-3.5 px-4 text-subdued">Chowk</td>
                    <td className="py-3.5 px-4 text-right tabular-nums">8 / wk</td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium">20 pcs</td>
                    <td className="py-3.5 px-5 text-right tabular-nums">₹2,150</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-medium text-ink">Kaiserbagh Taanka Guild</td>
                    <td className="py-3.5 px-4 text-subdued">Kaiserbagh</td>
                    <td className="py-3.5 px-4 text-right tabular-nums">6 / wk</td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium">14 pcs</td>
                    <td className="py-3.5 px-5 text-right tabular-nums">₹2,250</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-medium text-ink">Aminabad Bakhiya House</td>
                    <td className="py-3.5 px-4 text-subdued">Aminabad</td>
                    <td className="py-3.5 px-4 text-right tabular-nums">5 / wk</td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium">12 pcs</td>
                    <td className="py-3.5 px-5 text-right tabular-nums">₹2,320</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 font-medium text-ink">Gomti Shadow-Work Studio</td>
                    <td className="py-3.5 px-4 text-subdued">Husainabad</td>
                    <td className="py-3.5 px-4 text-right tabular-nums">9 / wk</td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium">14 pcs</td>
                    <td className="py-3.5 px-5 text-right tabular-nums">₹2,420</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3.5 bg-ivory/70 border-t border-border-stone text-xs text-subdued">
              Calculated deterministically in code from weekly production capacity, committed units, and finishing buffers—never by an LLM.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
