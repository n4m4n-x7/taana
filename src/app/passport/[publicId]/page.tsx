import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, ShieldCheck, ShieldAlert, Ban, Printer } from "lucide-react";
import { getPublicPassport } from "@/server/queries";
import { buildPassportUrl } from "@/lib/qr";
import { getLocale } from "@/i18n/server";
import { TRUST_STATUS_META } from "@/lib/provenance";
import { formatDateTime, formatShortDate } from "@/lib/utils";
import { TrustBadge } from "@/components/ui/trust-badge";
import { Button } from "@/components/ui/button";
import { SuspiciousReportForm } from "@/features/passport/suspicious-report-form";

export default async function CraftPassportPage({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  const { publicId } = await params;
  const [data, locale] = await Promise.all([getPublicPassport(publicId), getLocale()]);

  if (!data) notFound();
  const { passport, events, evidenceFiles, integrity } = data;
  const trustMeta = TRUST_STATUS_META[passport.trustStatus];
  const verifyUrl = buildPassportUrl(passport.publicId);

  return (
    <section className="editorial-container py-10 sm:py-16 max-w-5xl space-y-16">
      {passport.isRevoked && (
        <div
          role="alert"
          className="border-t border-b border-terracotta/50 py-4 flex items-start gap-3 text-terracotta"
        >
          <Ban className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.6} />
          <div className="space-y-1 text-sm">
            <p className="font-medium">This Craft Passport has been revoked.</p>
            <p className="text-xs text-charcoal">
              {passport.revokedReason || "This identifier was deactivated. Do not treat it as valid proof of origin."}
            </p>
          </div>
        </div>
      )}

      {/* Unboxed Specimen Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pb-14 border-b border-border-stone">
        <div className="lg:col-span-4 space-y-8">
          <div className="overflow-hidden bg-linen aspect-[3/4]">
            <img
              src={passport.productImage || "/images/noor-kurta.jpg"}
              alt={passport.productNameEn}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="space-y-4 pt-2 border-t border-border-stone">
            <div className="bg-white p-4 flex items-center justify-center border border-border-stone/70">
              <img
                src={`/api/passports/${encodeURIComponent(passport.publicId)}/qr`}
                alt={`QR Code for ${passport.publicId}`}
                className="h-36 w-36"
              />
            </div>
            <div className="flex flex-wrap gap-2 no-print">
              <Button asChild size="sm" variant="subtle">
                <a href={`/api/passports/${encodeURIComponent(passport.publicId)}/qr?format=svg&download=true`}>
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} /> SVG
                </a>
              </Button>
              <Button asChild size="sm" variant="subtle">
                <a href={`/api/passports/${encodeURIComponent(passport.publicId)}/qr?format=png&download=true`}>
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} /> PNG
                </a>
              </Button>
              <Button asChild size="sm" variant="subtle">
                <Link href={`/verify?code=${encodeURIComponent(passport.publicId)}`}>
                  <Printer className="h-3.5 w-3.5" strokeWidth={1.5} /> Verify
                </Link>
              </Button>
            </div>
            <p className="text-[11px] text-subdued break-all font-mono">{verifyUrl}</p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <div className="space-y-3 pb-6 border-b border-ink/20">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs text-forest">{passport.publicId}</span>
              <TrustBadge status={passport.trustStatus} locale={locale} />
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">
              {locale === "hi" ? passport.productNameHi : passport.productNameEn}
            </h1>
            <p className="text-sm text-charcoal/80 max-w-2xl leading-relaxed pt-1">
              {trustMeta.descriptionEn} A database lookup alone does not guarantee physical authenticity.
            </p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5 text-sm">
            <div className="pb-4 border-b border-border-stone/70">
              <dt className="text-xs text-subdued">Craft &amp; district</dt>
              <dd className="text-ink mt-1">
                {passport.craftNameSnapshot} ·{" "}
                <Link href={`/districts/${passport.districtSlug}`} className="underline underline-offset-4 hover:text-forest">
                  {passport.districtNameSnapshot}
                </Link>
              </dd>
            </div>
            <div className="pb-4 border-b border-border-stone/70">
              <dt className="text-xs text-subdued">Maker (consented public name)</dt>
              <dd className="text-ink mt-1">
                <Link href={`/artisans/${passport.artisanSlug}`} className="underline underline-offset-4 hover:text-forest">
                  {passport.makerPublicNameSnapshot}
                </Link>
              </dd>
            </div>
            <div className="pb-4 border-b border-border-stone/70">
              <dt className="text-xs text-subdued">Workshop &amp; locality</dt>
              <dd className="text-ink mt-1">
                {passport.workshopNameEn} · {passport.workshopLocality}
              </dd>
            </div>
            <div className="pb-4 border-b border-border-stone/70">
              <dt className="text-xs text-subdued">Material</dt>
              <dd className="text-charcoal mt-1">{passport.materialSnapshot}</dd>
            </div>
            <div className="pb-4 border-b border-border-stone/70">
              <dt className="text-xs text-subdued">Production date</dt>
              <dd className="text-charcoal mt-1">{formatShortDate(passport.productionDate, locale)}</dd>
            </div>
            <div className="pb-4 border-b border-border-stone/70">
              <dt className="text-xs text-subdued">Issuer</dt>
              <dd className="text-charcoal mt-1">
                {passport.issuerName} ({passport.issuerType.replace(/_/g, " ").toLowerCase()})
              </dd>
            </div>
          </dl>

          {/* Integrity note — flat hairline callout */}
          <div className="flex items-start gap-3 py-4 border-t border-b border-border-stone">
            {integrity.intact ? (
              <ShieldCheck className="h-4 w-4 text-forest shrink-0 mt-0.5" strokeWidth={1.6} />
            ) : (
              <ShieldAlert className="h-4 w-4 text-terracotta shrink-0 mt-0.5" strokeWidth={1.6} />
            )}
            <div className="text-xs space-y-1 min-w-0">
              <p className="font-medium text-ink">
                {integrity.intact
                  ? `Append-only hash chain verified (${integrity.checkedCount} events intact)`
                  : `Integrity warning: ${integrity.reason}`}
              </p>
              <p className="text-subdued leading-relaxed">
                Verified via SHA-256 chaining and HMAC-SHA256 using Node.js crypto. This is a tamper-evident database ledger, not a public blockchain.
              </p>
              <p className="font-mono text-[11px] text-subdued truncate">
                Head hash: {integrity.headHash}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <Link
              href={`/products/${passport.productSlug}`}
              className="text-xs font-medium text-ink border-b border-ink/50 pb-0.5 hover:border-forest hover:text-forest transition-colors"
            >
              View product listing
            </Link>
            <SuspiciousReportForm publicId={passport.publicId} />
          </div>
        </div>
      </div>

      {/* Open Hairline Provenance Timeline — zero boxes */}
      <div className="space-y-8">
        <div className="space-y-1">
          <h2 className="font-serif text-3xl sm:text-4xl text-ink">Production &amp; provenance ledger</h2>
          <p className="text-xs text-subdued">
            Original entries are preserved append-only; corrections link to superseded records.
          </p>
        </div>

        <ol className="divide-y divide-border-stone border-t border-b border-border-stone">
          {events.map((ev) => (
            <li key={ev.id} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
              <div className="sm:col-span-3 flex items-baseline gap-3">
                <span className="text-[11px] tabular-nums text-subdued w-5 shrink-0">
                  {String(ev.seq).padStart(2, "0")}
                </span>
                <span className="text-xs text-subdued tabular-nums">
                  {formatDateTime(ev.occurredAt, locale)}
                </span>
              </div>
              <div className="sm:col-span-9 space-y-1.5 min-w-0">
                <h3
                  className={`font-sans text-sm font-medium ${
                    ev.eventType === "REVOKED" ? "text-terracotta" : "text-ink"
                  }`}
                >
                  {locale === "hi" ? ev.titleHi : ev.titleEn}
                </h3>
                <p className="text-sm text-charcoal/80 leading-relaxed">{ev.notes}</p>
                <p className="text-[11px] text-subdued flex flex-wrap gap-x-5 gap-y-1 pt-1">
                  <span>{ev.locationPublic}</span>
                  <span>{ev.issuerLabel}</span>
                  {ev.evidenceReference && <span className="font-mono text-forest">{ev.evidenceReference}</span>}
                  <span className="font-mono">{ev.eventHash.slice(0, 12)}…</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {evidenceFiles.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-serif text-3xl text-ink">Linked evidence records</h2>
          <ul className="divide-y divide-border-stone border-t border-b border-border-stone">
            {evidenceFiles.map((f) => (
              <li key={f.id} className="py-3.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-ink">{f.caption}</span>
                <span className="font-mono text-[11px] text-subdued truncate max-w-sm">
                  {f.sha256Digest}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-xs text-subdued">
        Privacy assurance: Private artisan contact details, home addresses, and KYC files are strictly excluded from public Craft Passports.
      </p>
    </section>
  );
}
