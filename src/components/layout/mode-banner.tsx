import { getModeStatusSummary } from "@/lib/config";
import type { Locale } from "@/i18n/dictionaries";

export function ModeBanner({ locale = "en" }: { locale?: Locale }) {
  const status = getModeStatusSummary();

  if (status.mode === "connected") {
    return (
      <div className="no-print border-b border-ink/10 bg-ink text-ivory/80 text-[11px] tracking-[0.01em]">
        <div className="editorial-container flex flex-wrap items-center justify-between gap-2 py-1.5">
          <span>
            {locale === "hi"
              ? "कनेक्टेड मोड — PostgreSQL डेटाबेस सक्रिय"
              : "Connected mode — PostgreSQL active"}
          </span>
          <span className="text-ivory/60">
            {status.geminiConfigured
              ? `Gemini (${status.geminiModel})`
              : locale === "hi"
                ? "AI उपलब्ध नहीं (मैन्युअल मोड)"
                : "Manual mode (Gemini unconfigured)"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="no-print border-b border-border-stone bg-linen/70 text-subdued text-[11px] tracking-[0.01em]">
      <div className="editorial-container flex items-center justify-between gap-4 py-1.5">
        <span className="truncate">
          {locale === "hi"
            ? "डेमो मोड — स्थानीय नमूना डेटासेट (कोई वास्तविक भुगतान नहीं)"
            : "Demo mode — local sample dataset, no real payments"}
        </span>
        <span className="hidden sm:inline shrink-0 text-subdued/80">
          {status.geminiConfigured
            ? `Gemini (${status.geminiModel})`
            : locale === "hi"
              ? "मैन्युअल फ़ॉलबैक सक्रिय"
              : "Gemini manual fallback"}
        </span>
      </div>
    </div>
  );
}
