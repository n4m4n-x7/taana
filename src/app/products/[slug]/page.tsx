import Link from "next/link";
import { notFound } from "next/navigation";
import { addDays, format } from "date-fns";
import { and, eq } from "drizzle-orm";
import { ArrowLeft, QrCode, ShieldCheck } from "lucide-react";
import { getPublicProductBySlug } from "@/server/queries";
import { getSessionUser } from "@/lib/auth";
import { getCurrencyPreference, getLocale } from "@/i18n/server";
import { formatMoneyFromPaise, formatInrExact } from "@/lib/money";
import { TrustBadge } from "@/components/ui/trust-badge";
import { ProductDetailActions } from "@/features/marketplace/product-detail-actions";
import { getDb } from "@/db";
import { wishlists } from "@/db/schema";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, user, locale, currency] = await Promise.all([
    getPublicProductBySlug(slug),
    getSessionUser(),
    getLocale(),
    getCurrencyPreference(),
  ]);

  if (!data) notFound();
  const { product, images, variants } = data;

  let initialSaved = false;
  if (user) {
    const db = await getDb();
    const [wl] = await db
      .select({ id: wishlists.id })
      .from(wishlists)
      .where(and(eq(wishlists.userId, user.id), eq(wishlists.productId, product.id)))
      .limit(1);
    initialSaved = Boolean(wl);
  }

  const estDispatch = format(addDays(new Date(), product.leadTimeDays + 2), "d MMM yyyy");

  return (
    <section className="editorial-container py-8 sm:py-12">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-1.5 text-xs text-subdued hover:text-forest mb-8"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to collection
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left: Frameless Image Gallery */}
        <div className="lg:col-span-7 space-y-5">
          <div className="overflow-hidden bg-linen aspect-[3/4] max-h-[760px]">
            <img
              src={images[0]?.url || "/images/noor-kurta.jpg"}
              alt={locale === "hi" ? product.nameHi : product.nameEn}
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.02]"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-2 gap-5">
              {images.slice(1).map((img) => (
                <div key={img.id} className="overflow-hidden bg-linen aspect-[4/3]">
                  <img src={img.url} alt={img.altEn} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
          <p className="text-[11px] text-subdued">
            Illustrative craft imagery shown for demonstration. Sample records are fictional.
          </p>
        </div>

        {/* Right: Specifications, Pricing, Provenance & Actions */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-8">
          <div className="space-y-3 pb-6 border-b border-border-stone">
            <div className="flex flex-wrap items-center gap-2 text-xs text-subdued">
              <Link href={`/districts/${product.districtSlug}`} className="hover:text-ink underline-offset-4 hover:underline">
                {locale === "hi" ? product.districtNameHi : product.districtNameEn}
              </Link>
              <span>·</span>
              <span>{locale === "hi" ? product.craftNameHi : product.craftNameEn}</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">
              {locale === "hi" ? product.nameHi : product.nameEn}
            </h1>
            <div className="flex items-baseline gap-4 pt-1">
              <span className="text-2xl text-ink tabular-nums">
                {formatMoneyFromPaise(product.retailPricePaise, currency)}
              </span>
              {currency !== "INR" && (
                <span className="text-xs text-subdued tabular-nums">
                  {formatInrExact(product.retailPricePaise)} base INR · est.
                </span>
              )}
            </div>
            <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-1">
              <TrustBadge status={product.evidenceStatus} locale={locale} />
              <span className="text-xs text-subdued tabular-nums">
                {product.stockQty > 0 ? `${product.stockQty} ready to dispatch` : "Currently out of stock"}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-[15px] text-charcoal/90 leading-[1.7]">
            {locale === "hi" ? product.storyHi : product.storyEn}
          </p>

          <ProductDetailActions
            productId={product.id}
            productSlug={product.slug}
            stockQty={product.stockQty}
            variants={variants}
            isSignedIn={Boolean(user)}
            initialSaved={initialSaved}
          />

          {/* Price Breakdown — open hairline ledger */}
          <dl className="divide-y divide-border-stone border-t border-b border-border-stone text-xs">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-subdued">Retail unit price</dt>
              <dd className="tabular-nums font-medium text-ink">{formatInrExact(product.retailPricePaise)}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-subdued">Wholesale indicative unit (MOQ {product.moq})</dt>
              <dd className="tabular-nums font-medium text-ink">{formatInrExact(product.wholesalePricePaise)}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-subdued">Estimated dispatch window</dt>
              <dd className="text-ink font-medium">{estDispatch} ({product.leadTimeDays}d prep)</dd>
            </div>
            <p className="py-2.5 text-[11px] text-subdued">
              Shipping, taxes, and export customs duties are separated transparently at checkout.
            </p>
          </dl>

          {/* Craft Passport Specimen Strip */}
          {product.primaryPassportPublicId && (
            <div className="border-l-2 border-forest pl-5 py-1 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs text-forest font-medium inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Craft Passport linked
                </p>
                <span className="font-mono text-xs text-ink">{product.primaryPassportPublicId}</span>
              </div>
              <p className="text-xs text-charcoal/80 leading-relaxed">
                Inspect the append-only production timeline, issuer notes, and verification evidence for this piece.
              </p>
              <div className="pt-1 flex items-center gap-4">
                <Link
                  href={`/passport/${product.primaryPassportPublicId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink border-b border-ink pb-0.5 hover:text-forest hover:border-forest transition-colors"
                >
                  <QrCode className="h-3.5 w-3.5" strokeWidth={1.5} />
                  View Craft Passport
                </Link>
              </div>
            </div>
          )}

          {/* Workshop & Materials */}
          <dl className="divide-y divide-border-stone border-t border-b border-border-stone text-sm">
            <div className="py-3.5 grid grid-cols-3 gap-4">
              <dt className="text-subdued">Artisan &amp; workshop</dt>
              <dd className="col-span-2 text-ink">
                <Link href={`/artisans/${product.artisanSlug}`} className="font-medium hover:text-forest border-b border-border-stone hover:border-forest transition-colors">
                  {locale === "hi" ? product.artisanPublicNameHi : product.artisanPublicName}
                </Link>
                <span className="block text-xs text-subdued mt-1">
                  {product.workshopNameEn} · {product.workshopLocality}
                </span>
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-3 gap-4">
              <dt className="text-subdued">Materials</dt>
              <dd className="col-span-2 text-charcoal">{product.materials}</dd>
            </div>
            <div className="py-3.5 grid grid-cols-3 gap-4">
              <dt className="text-subdued">Dimensions</dt>
              <dd className="col-span-2 text-charcoal">{product.dimensions}</dd>
            </div>
            <div className="py-3.5 grid grid-cols-3 gap-4">
              <dt className="text-subdued">Care</dt>
              <dd className="col-span-2 text-charcoal">
                {locale === "hi" ? product.careInstructionsHi : product.careInstructionsEn}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
