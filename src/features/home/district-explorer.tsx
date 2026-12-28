"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left: Restrained interactive district list */}
      <div className="lg:col-span-5 divide-y divide-border-stone border-t border-b border-border-stone">
        {districts.map((d) => {
          const isActive = d.slug === active.slug;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedSlug(d.slug)}
              className={cn(
                "w-full py-4 px-2 flex items-baseline justify-between gap-4 text-left transition-colors cursor-pointer group",
                isActive ? "bg-linen/70 text-ink" : "hover:bg-linen/40 text-charcoal"
              )}
              aria-pressed={isActive}
            >
              <div className="flex items-baseline gap-3">
                <span
                  className={cn(
                    "font-serif text-2xl transition-colors",
                    isActive ? "text-forest" : "text-ink group-hover:text-forest"
                  )}
                >
                  {locale === "hi" ? d.nameHi : d.nameEn}
                </span>
                {d.isPrimaryFocus && (
                  <span className="text-[11px] font-medium text-terracotta">
                    {locale === "hi" ? "मुख्य केंद्र" : "Primary focus"}
                  </span>
                )}
              </div>
              <span className="text-xs text-subdued text-right">
                {locale === "hi" ? d.odopProductHi : d.odopProductEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Selected district editorial plate */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-6 bg-linen/50 border border-border-stone p-5 sm:p-7 rounded-[10px]">
        <div className="sm:col-span-6 overflow-hidden rounded-[6px] bg-linen aspect-[3/4]">
          <img
            src={active.heroImage}
            alt={`${active.nameEn} — ${active.odopProductEn}`}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
        </div>
        <div className="sm:col-span-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-subdued border-b border-border-stone pb-3">
              <span>{active.region} · Uttar Pradesh</span>
              <span>{active.productCount} {locale === "hi" ? "उत्पाद" : "pieces"}</span>
            </div>
            <div>
              <h3 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
                {locale === "hi" ? active.nameHi : active.nameEn}
              </h3>
              <p className="text-sm font-medium text-forest mt-1">
                {locale === "hi" ? active.odopProductHi : active.odopProductEn}
              </p>
            </div>
            <p className="text-sm text-charcoal/85 leading-relaxed">
              {locale === "hi" ? active.summaryHi : active.summaryEn}
            </p>
            <dl className="grid grid-cols-2 gap-4 pt-2 border-t border-border-stone/70 text-xs">
              <div>
                <dt className="text-subdued">{locale === "hi" ? "कार्यशालाएं" : "Workshops"}</dt>
                <dd className="text-base font-medium text-ink tabular-nums mt-0.5">{active.workshopCount}</dd>
              </div>
              <div>
                <dt className="text-subdued">{locale === "hi" ? "GI संदर्भ" : "GI Context"}</dt>
                <dd className="text-sm font-medium text-ink mt-0.5">
                  {active.giRegistered ? (locale === "hi" ? "पंजीकृत शिल्प" : "Registry-listed") : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="sm">
              <Link href={`/districts/${active.slug}`}>
                {locale === "hi" ? "जिले की प्रोफ़ाइल" : "Explore district"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href={`/marketplace?district=${active.slug}`}>
                {locale === "hi" ? "शिल्प देखें" : "Shop pieces"}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
