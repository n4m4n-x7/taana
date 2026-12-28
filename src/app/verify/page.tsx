import { Suspense } from "react";
import { QrVerifyClient } from "@/features/passport/qr-verify-client";

export default function VerifyPage() {
  return (
    <section className="editorial-container py-8 sm:py-12 max-w-5xl space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pb-5 border-b border-border-stone">
        <div className="md:col-span-6 space-y-1.5">
          <p className="text-xs text-subdued">Provenance verification</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.03]">
            Verify a product
          </h1>
        </div>
        <p className="md:col-span-6 text-xs sm:text-sm text-subdued leading-relaxed md:text-right">
          A database lookup never automatically proves authenticity—trust states remain explicitly separated.
        </p>
      </div>

      <Suspense fallback={<div className="text-sm text-subdued py-12">Loading scanner…</div>}>
        <QrVerifyClient />
      </Suspense>
    </section>
  );
}
