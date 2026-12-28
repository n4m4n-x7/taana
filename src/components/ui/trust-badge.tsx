import { ShieldCheck, ShieldAlert, FileText, Clock, Ban, HelpCircle } from "lucide-react";
import { TRUST_STATUS_META, type TrustStatus } from "@/lib/provenance";
import { cn } from "@/lib/utils";

export function TrustBadge({
  status,
  locale = "en",
  compact = false,
  className,
}: {
  status: TrustStatus | "UNKNOWN";
  locale?: "en" | "hi";
  compact?: boolean;
  className?: string;
}) {
  if (status === "UNKNOWN") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-[6px] border border-terracotta/30 bg-terracotta/10 px-2.5 py-1 text-xs font-medium text-terracotta",
          className
        )}
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        {locale === "hi" ? "अज्ञात पहचानकर्ता" : "Unknown identifier"}
      </span>
    );
  }

  const meta = TRUST_STATUS_META[status];
  const toneClass =
    meta.badgeTone === "verified"
      ? "border-[#173F35]/25 bg-[#E6F1ED] text-forest"
      : meta.badgeTone === "info"
        ? "border-brass/35 bg-[#F5EFE2] text-[#6B4F29]"
        : meta.badgeTone === "warning"
          ? "border-[#B47A2C]/40 bg-[#FAF2E3] text-[#7A4E16]"
          : meta.badgeTone === "revoked"
            ? "border-terracotta/35 bg-terracotta/10 text-terracotta"
            : "border-border-stone bg-linen text-charcoal";

  const Icon =
    status === "INDEPENDENTLY_VERIFIED"
      ? ShieldCheck
      : status === "COOPERATIVE_REVIEWED"
        ? ShieldAlert
        : status === "UNDER_REVIEW"
          ? Clock
          : status === "REVOKED"
            ? Ban
            : FileText;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs font-medium",
        toneClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{locale === "hi" ? meta.labelHi : compact ? meta.shortEn : meta.labelEn}</span>
    </span>
  );
}
