import { Suspense } from "react";
import { QrVerifyClient } from "@/features/passport/qr-verify-client";

export default function VerifyPage() {
  return (
    <section className="editorial-container py-10 sm:py-16 max-w-5xl space-y-8">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-brass">
          Provenance Verification
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-tight">
          Verify a product
        </h1>
        <p className="text-sm sm:text-base text-subdued leading-relaxed">
          Scan a woven QR tag or enter its Craft Passport ID. A database match never automatically proves authenticity—we clearly distinguish self-declared, cooperative-reviewed, independently verified, under-review, revoked, and unknown records.
        </p>
      </div>

      <Suspense fallback={<div className="text-sm text-subdued py-12">Loading scanner…</div>}>
        <QrVerifyClient />
      </Suspense>
    </section>
  );
}
