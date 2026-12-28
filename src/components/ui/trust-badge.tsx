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
          "inline-flex items-center gap-2 text-xs font-medium text-terracotta",
          className
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-terracotta shrink-0" aria-hidden="true" />
        {locale === "hi" ? "अज्ञात पहचानकर्ता" : "Unknown identifier"}
      </span>
    );
  }

  const meta = TRUST_STATUS_META[status];
  const dotClass =
    meta.badgeTone === "verified"
      ? "bg-forest"
      : meta.badgeTone === "info"
        ? "bg-brass"
        : meta.badgeTone === "warning"
          ? "bg-[#9B6A26]"
          : meta.badgeTone === "revoked"
            ? "bg-terracotta"
            : "bg-subdued";

  const textClass =
    meta.badgeTone === "verified"
      ? "text-forest"
      : meta.badgeTone === "info"
        ? "text-[#6A4F2A]"
        : meta.badgeTone === "warning"
          ? "text-[#7A4E16]"
          : meta.badgeTone === "revoked"
            ? "text-terracotta"
            : "text-charcoal";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs font-medium",
        textClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotClass)} aria-hidden="true" />
      <span>{locale === "hi" ? meta.labelHi : compact ? meta.shortEn : meta.labelEn}</span>
    </span>
  );
}
