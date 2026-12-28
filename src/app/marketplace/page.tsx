import { Suspense } from "react";
import { getPublicCrafts, getPublicDistricts, getPublicProducts } from "@/server/queries";
import { getCurrencyPreference, getDictionary, getLocale } from "@/i18n/server";
import { MarketplaceBrowser } from "@/features/marketplace/marketplace-browser";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);

  const [locale, currency, districts, crafts, productData] = await Promise.all([
    getLocale(),
    getCurrencyPreference(),
    getPublicDistricts(),
    getPublicCrafts(),
    getPublicProducts({
      q: pick("q"),
      district: pick("district"),
      craft: pick("craft"),
      material: pick("material"),
      maxPriceInr: pick("maxPrice") ? Number(pick("maxPrice")) : undefined,
      maxLeadTime: pick("maxLeadTime") ? Number(pick("maxLeadTime")) : undefined,
      wholesaleOnly: pick("wholesale") === "true",
      sort: pick("sort"),
      limit: 48,
    }),
  ]);

  const dict = await getDictionary(locale);
  const materials = ["Cotton", "Silk", "Georgette", "Brass", "Wool", "Glass", "Oil", "Wood", "Clay"];

  return (
    <section className="editorial-container py-10 sm:py-14">
      <div className="space-y-2 mb-8 max-w-2xl">
        <h1 className="font-serif text-4xl sm:text-5xl text-ink">{dict.marketplace.title}</h1>
        <p className="text-sm sm:text-base text-subdued leading-relaxed">{dict.marketplace.subtitle}</p>
      </div>

      <Suspense fallback={<div className="text-sm text-subdued py-12">{dict.common.loading}</div>}>
        <MarketplaceBrowser
          items={productData.items}
          total={productData.total}
          districts={districts}
          crafts={crafts}
          materials={materials}
          locale={locale}
          currency={currency}
          dict={dict}
        />
      </Suspense>
    </section>
  );
}
