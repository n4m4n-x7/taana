"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface DistrictItem {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  region: string;
  odopProductEn: string;
  odopProductHi: string;
  summaryEn: string;
  summaryHi: string;
  heroImage: string;
  isPrimaryFocus: boolean;
  productCount: number;
  workshopCount: number;
  giRegistered: boolean;
}

export function DistrictExplorer({
  districts,
  locale = "en",
}: {
  districts: DistrictItem[];
  locale?: "en" | "hi";
}) {
  const [selectedSlug, setSelectedSlug] = React.useState(districts[0]?.slug ?? "lucknow");
  const active = districts.find((d) => d.slug === selectedSlug) ?? districts[0];
  if (!active) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
      {/* Left: Pure hairline district index */}
      <div className="lg:col-span-5 divide-y divide-border-stone border-t border-b border-border-stone">
        {districts.map((d, idx) => {
          const isActive = d.slug === active.slug;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedSlug(d.slug)}
              className={cn(
                "w-full py-4 flex items-baseline justify-between gap-4 text-left transition-colors cursor-pointer group",
                isActive ? "text-ink" : "text-subdued hover:text-ink"
              )}
              aria-pressed={isActive}
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <span className="text-[11px] tabular-nums text-subdued/70 w-5 shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "font-serif text-[26px] leading-none transition-colors",
                    isActive ? "text-ink" : "text-ink/55 group-hover:text-ink"
                  )}
                >
                  {locale === "hi" ? d.nameHi : d.nameEn}
                </span>
              </div>
              <span
                className={cn(
                  "text-xs text-right shrink-0 transition-colors",
                  isActive ? "text-forest font-medium" : "text-subdued/80"
                )}
              >
                {locale === "hi" ? d.odopProductHi : d.odopProductEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Frameless editorial plate directly on ivory */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-8 items-start">
        <div className="sm:col-span-6 overflow-hidden bg-linen aspect-[3/4]">
          <img
            src={active.heroImage}
            alt={`${active.nameEn} — ${active.odopProductEn}`}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="sm:col-span-6 flex flex-col justify-between gap-8 sm:pt-1">
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-subdued pb-3 border-b border-border-stone">
              <span>{active.region}, Uttar Pradesh</span>
              <span className="tabular-nums">
                {active.productCount} {locale === "hi" ? "उत्पाद" : "pieces"}
              </span>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-4xl sm:text-[42px] text-ink leading-[1.02]">
                {locale === "hi" ? active.nameHi : active.nameEn}
              </h3>
              <p className="text-sm text-forest">
                {locale === "hi" ? active.odopProductHi : active.odopProductEn}
              </p>
            </div>
            <p className="text-sm text-charcoal/85 leading-[1.65]">
              {locale === "hi" ? active.summaryHi : active.summaryEn}
            </p>
            <dl className="grid grid-cols-2 gap-6 pt-4 border-t border-border-stone text-xs">
              <div>
                <dt className="text-subdued">{locale === "hi" ? "कार्यशालाएं" : "Workshops"}</dt>
                <dd className="text-base font-medium text-ink tabular-nums mt-1">{active.workshopCount}</dd>
              </div>
              <div>
                <dt className="text-subdued">{locale === "hi" ? "GI संदर्भ" : "GI reference"}</dt>
                <dd className="text-sm text-ink mt-1">
                  {active.giRegistered ? (locale === "hi" ? "पंजीकृत शिल्प" : "Registry-listed") : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <Link
              href={`/districts/${active.slug}`}
              className="text-sm font-medium text-ink border-b border-ink pb-0.5 hover:text-forest hover:border-forest transition-colors"
            >
              {locale === "hi" ? "जिले की प्रोफ़ाइल" : "Read district notes"}
            </Link>
            <Link
              href={`/marketplace?district=${active.slug}`}
              className="text-sm text-subdued hover:text-ink transition-colors"
            >
              {locale === "hi" ? "शिल्प देखें" : "View pieces"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
