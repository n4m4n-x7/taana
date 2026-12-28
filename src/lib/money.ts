export type DisplayCurrency = "INR" | "GBP" | "USD" | "EUR";

/**
 * Indicative fixed conversion rates for UI display ONLY.
 * Clearly labeled in checkout and wholesale summaries as non-live demonstration estimates.
 * All authoritative ledger values remain in integer INR paise (1 INR = 100 paise).
 */
export const INDICATIVE_INR_PER_UNIT: Record<DisplayCurrency, number> = {
  INR: 1,
  GBP: 108,
  USD: 85,
  EUR: 92,
};

export const CURRENCY_META: Record<DisplayCurrency, { symbol: string; label: string; locale: string }> = {
  INR: { symbol: "₹", label: "INR (₹)", locale: "en-IN" },
  GBP: { symbol: "£", label: "GBP (£)", locale: "en-GB" },
  USD: { symbol: "$", label: "USD ($)", locale: "en-US" },
  EUR: { symbol: "€", label: "EUR (€)", locale: "de-DE" },
};

export function normalizeCurrency(value: string | null | undefined): DisplayCurrency {
  const upper = (value || "INR").toUpperCase();
  if (upper === "GBP" || upper === "USD" || upper === "EUR") return upper;
  return "INR";
}

export function formatMoneyFromPaise(
  paise: number,
  currency: DisplayCurrency = "INR",
  options?: { showDecimals?: boolean }
): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  const inr = safePaise / 100;
  const rate = INDICATIVE_INR_PER_UNIT[currency];
  const converted = inr / rate;
  const meta = CURRENCY_META[currency];
  const fractionDigits = options?.showDecimals ? 2 : currency === "INR" ? 0 : 0;

  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(converted);
}

export function formatInrExact(paise: number): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: safePaise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safePaise / 100);
}

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function computeExportEstimatePaise(
  merchandiseSubtotalPaise: number,
  destinationCountry: string
): {
  shippingPaise: number;
  dutiesTaxPaise: number;
  totalPaise: number;
  isExport: boolean;
  disclaimer: string;
} {
  const normalized = destinationCountry.trim().toLowerCase();
  const isIndia = normalized === "india" || normalized === "in";
  if (isIndia) {
    // Estimated domestic insured parcel + 5% apparel GST estimate (demo only)
    const shippingPaise = merchandiseSubtotalPaise >= 500000 ? 0 : 18000;
    const dutiesTaxPaise = Math.round(merchandiseSubtotalPaise * 0.05);
    return {
      shippingPaise,
      dutiesTaxPaise,
      totalPaise: merchandiseSubtotalPaise + shippingPaise + dutiesTaxPaise,
      isExport: false,
      disclaimer: "Estimated domestic shipping and indicative 5% textile tax for demonstration.",
    };
  }

  // Export indicative estimate (not a live carrier/customs API)
  const shippingPaise = Math.max(240000, Math.round(merchandiseSubtotalPaise * 0.11));
  const dutiesTaxPaise = Math.round(merchandiseSubtotalPaise * 0.12);
  return {
    shippingPaise,
    dutiesTaxPaise,
    totalPaise: merchandiseSubtotalPaise + shippingPaise + dutiesTaxPaise,
    isExport: true,
    disclaimer:
      "Indicative export estimate only (courier freight & destination customs/VAT vary by HS code and live tariffs).",
  };
}
