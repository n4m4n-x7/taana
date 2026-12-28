import { cn } from "@/lib/utils";

export function TaanaMark({ className }: { className?: string }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect x="6" y="6" width="36" height="36" stroke="currentColor" strokeWidth="1.75" />
      <line x1="16" y1="10" x2="16" y2="38" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="24" y1="10" x2="24" y2="38" stroke="#A17A48" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="32" y1="10" x2="32" y2="38" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="10" y1="17" x2="14" y2="17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="18" y1="17" x2="30" y2="17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="34" y1="17" x2="38" y2="17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="10" y1="24" x2="22" y2="24" stroke="#A44832" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="26" y1="24" x2="38" y2="24" stroke="#A44832" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="10" y1="31" x2="14" y2="31" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="18" y1="31" x2="30" y2="31" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
      <line x1="34" y1="31" x2="38" y2="31" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  );
}

export function TaanaLogo({
  locale = "en",
  inverted = false,
  className,
}: {
  locale?: "en" | "hi";
  inverted?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", inverted ? "text-ivory" : "text-forest", className)}>
      <TaanaMark />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            locale === "hi"
              ? "font-sans text-[21px] font-semibold tracking-normal leading-tight"
              : "font-serif text-[22px] tracking-[0.14em]",
            inverted ? "text-ivory" : "text-ink"
          )}
        >
          {locale === "hi" ? "ताना" : "TAANA"}
        </span>
      </span>
    </span>
  );
}
