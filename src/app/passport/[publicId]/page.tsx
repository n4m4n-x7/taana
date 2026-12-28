import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, ShieldCheck, ShieldAlert, Ban, Printer, FileText } from "lucide-react";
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
    <section className="editorial-container py-8 sm:py-14 max-w-5xl space-y-10">
      {/* Revoked Alert Banner */}
      {passport.isRevoked && (
        <div
          role="alert"
          className="rounded-[10px] border border-terracotta/40 bg-terracotta/10 p-5 flex items-start gap-3 text-terracotta"
        >
          <Ban className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold">This Craft Passport has been revoked.</p>
            <p className="text-xs text-charcoal">
              {passport.revokedReason || "This identifier was deactivated. Do not treat it as valid proof of origin."}
            </p>
          </div>
        </div>
      )}

      {/* Header Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-[10px] border border-border-stone bg-white p-6 sm:p-9 items-start">
        <div className="lg:col-span-4 space-y-4">
          <div className="overflow-hidden rounded-[8px] border border-border-stone bg-linen aspect-[3/4]">
            <img
              src={passport.productImage || "/images/noor-kurta.jpg"}
              alt={passport.productNameEn}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="rounded-[8px] border border-border-stone bg-ivory p-4 text-center space-y-3">
            <img
              src={`/api/passports/${encodeURIComponent(passport.publicId)}/qr`}
              alt={`QR Code for ${passport.publicId}`}
              className="mx-auto h-36 w-36 bg-white p-2 rounded-[6px] border border-border-stone"
            />
            <div className="flex flex-wrap justify-center gap-2 no-print">
              <Button asChild size="sm" variant="subtle">
                <a href={`/api/passports/${encodeURIComponent(passport.publicId)}/qr?format=svg&download=true`}>
                  <Download className="h-3.5 w-3.5" /> SVG
                </a>
              </Button>
              <Button asChild size="sm" variant="subtle">
                <a href={`/api/passports/${encodeURIComponent(passport.publicId)}/qr?format=png&download=true`}>
                  <Download className="h-3.5 w-3.5" /> PNG
                </a>
              </Button>
              <Button asChild size="sm" variant="subtle">
                <Link href={`/verify?code=${encodeURIComponent(passport.publicId)}`}>
                  <Printer className="h-3.5 w-3.5" /> Verify
                </Link>
              </Button>
            </div>
            <p className="text-[11px] text-subdued break-all font-mono">{verifyUrl}</p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-2 pb-5 border-b border-border-stone">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-brass">
                Craft Passport · Public Record
              </p>
              <TrustBadge status={passport.trustStatus} locale={locale} />
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl text-ink leading-tight">
              {locale === "hi" ? passport.productNameHi : passport.productNameEn}
            </h1>
            <p className="font-mono text-sm text-forest font-semibold">{passport.publicId}</p>
          </div>

          <p className="text-sm text-charcoal/85 bg-linen/50 border border-border-stone rounded-[8px] p-4 leading-relaxed">
            <strong className="text-ink">What this status means: </strong>
            {trustMeta.descriptionEn} A database lookup alone does not guarantee physical authenticity.
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
            <div>
              <dt className="text-xs text-subdued">Craft & District</dt>
              <dd className="font-medium text-ink mt-0.5">
                {passport.craftNameSnapshot} ·{" "}
                <Link href={`/districts/${passport.districtSlug}`} className="underline underline-offset-4 hover:text-forest">
                  {passport.districtNameSnapshot}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-subdued">Maker (consented public name)</dt>
              <dd className="font-medium text-ink mt-0.5">
                <Link href={`/artisans/${passport.artisanSlug}`} className="underline underline-offset-4 hover:text-forest">
                  {passport.makerPublicNameSnapshot}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-subdued">Workshop & public locality</dt>
              <dd className="font-medium text-ink mt-0.5">
                {passport.workshopNameEn} · {passport.workshopLocality}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-subdued">Material</dt>
              <dd className="text-charcoal mt-0.5">{passport.materialSnapshot}</dd>
            </div>
            <div>
              <dt className="text-xs text-subdued">Production date</dt>
              <dd className="text-charcoal mt-0.5">{formatShortDate(passport.productionDate, locale)}</dd>
            </div>
            <div>
              <dt className="text-xs text-subdued">Issuer</dt>
              <dd className="text-charcoal mt-0.5">
                {passport.issuerName} ({passport.issuerType.replace(/_/g, " ").toLowerCase()})
              </dd>
            </div>
          </dl>

          {/* Integrity Check */}
          <div className="rounded-[8px] border border-border-stone bg-ivory p-4 flex items-start gap-3">
            {integrity.intact ? (
              <ShieldCheck className="h-5 w-5 text-forest shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-terracotta shrink-0 mt-0.5" />
            )}
            <div className="text-xs space-y-1 min-w-0">
              <p className="font-medium text-ink">
                {integrity.intact
                  ? `Append-only hash chain verified (${integrity.checkedCount} events intact)`
                  : `Integrity warning: ${integrity.reason}`}
              </p>
              <p className="text-subdued">
                Verified using SHA-256 chaining and HMAC-SHA256 via Node.js crypto. This is a tamper-evident database ledger, not a public blockchain.
              </p>
              <p className="font-mono text-[11px] text-subdued truncate">
                Head hash: {integrity.headHash}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border-stone">
            <Link
              href={`/products/${passport.productSlug}`}
              className="text-xs font-medium text-forest hover:underline underline-offset-4"
            >
              View product listing →
            </Link>
            <SuspiciousReportForm publicId={passport.publicId} />
          </div>
        </div>
      </div>

      {/* Vertical Provenance Timeline */}
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-3xl text-ink">Production & provenance timeline</h2>
          <p className="text-xs text-subdued">
            Original entries are preserved append-only; corrections link to superseded records.
          </p>
        </div>

        <ol className="relative border-l border-border-stone ml-3 space-y-6 pl-7">
          {events.map((ev) => (
            <li key={ev.id} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[34px] top-1.5 h-3 w-3 rounded-full border-2 border-ivory ${
                  ev.eventType === "REVOKED" ? "bg-terracotta" : "bg-forest"
                }`}
              />
              <div className="rounded-[8px] border border-border-stone bg-white p-4 sm:p-5 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-sans text-sm font-semibold text-ink">
                    {ev.seq}. {locale === "hi" ? ev.titleHi : ev.titleEn}
                  </h3>
                  <span className="text-xs text-subdued tabular-nums">
                    {formatDateTime(ev.occurredAt, locale)}
                  </span>
                </div>
                <p className="text-sm text-charcoal/85">{ev.notes}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-subdued pt-1 border-t border-border-stone/60">
                  <span>Location: {ev.locationPublic}</span>
                  <span>Issuer: {ev.issuerLabel}</span>
                  {ev.evidenceReference && (
                    <span className="font-mono text-forest">Ref: {ev.evidenceReference}</span>
                  )}
                  <span className="font-mono truncate max-w-[200px]">SHA-256: {ev.eventHash.slice(0, 12)}…</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Evidence Files */}
      {evidenceFiles.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-serif text-3xl text-ink">Linked evidence records</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {evidenceFiles.map((f) => (
              <div key={f.id} className="rounded-[8px] border border-border-stone bg-white p-4 flex items-center gap-4">
                <FileText className="h-5 w-5 text-brass shrink-0" />
                <div className="min-w-0 text-xs space-y-1">
                  <p className="font-medium text-ink">{f.caption}</p>
                  <p className="font-mono text-[11px] text-subdued truncate">Digest: {f.sha256Digest}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-subdued border-t border-border-stone pt-6">
        Privacy assurance: Private artisan contact details, home addresses, and KYC files are strictly excluded from public Craft Passports.
      </p>
    </section>
  );
}
