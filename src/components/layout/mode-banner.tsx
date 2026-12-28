import { getModeStatusSummary } from "@/lib/config";
import type { Locale } from "@/i18n/dictionaries";

export function ModeBanner({ locale = "en" }: { locale?: Locale }) {
  const status = getModeStatusSummary();

  if (status.mode === "connected") {
    return (
      <div className="no-print border-b border-forest/15 bg-forest text-ivory/90 text-[11px] sm:text-xs">
        <div className="editorial-container flex flex-wrap items-center justify-between gap-2 py-1.5">
          <span>
            {locale === "hi"
              ? "कनेक्टेड मोड · PostgreSQL डेटाबेस सक्रिय"
              : "Connected mode · PostgreSQL database active"}
          </span>
          <span className="text-ivory/75">
            {status.geminiConfigured
              ? `Gemini ready (${status.geminiModel})`
              : locale === "hi"
                ? "AI असिस्टेंट उपलब्ध नहीं (मैन्युअल मोड)"
                : "Gemini AI not configured (manual fallback active)"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="no-print border-b border-border-stone bg-linen text-charcoal text-[11px] sm:text-xs">
      <div className="editorial-container flex flex-wrap items-center justify-between gap-2 py-1.5">
        <span className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-brass" aria-hidden="true" />
          <span>
            {locale === "hi"
              ? "डेमो मोड · स्थानीय PostgreSQL (PGlite) नमूना रिकॉर्ड — कोई वास्तविक भुगतान नहीं"
              : "Demonstration mode · Local embedded PostgreSQL sample dataset — no real payments processed"}
          </span>
        </span>
        <span className="text-subdued">
          {status.geminiConfigured
            ? `Gemini (${status.geminiModel})`
            : locale === "hi"
              ? "AI वैकल्पिक (मैन्युअल फ़ॉलबैक सक्रिय)"
              : "Gemini AI unconfigured (manual fallback active)"}
        </span>
      </div>
    </div>
  );
}
