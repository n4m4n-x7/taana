"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoneyFromPaise, type DisplayCurrency } from "@/lib/money";
import type { Dictionary, Locale } from "@/i18n/dictionaries";

interface MarketProduct {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  primaryMaterial: string;
  retailPricePaise: number;
  wholesalePricePaise: number;
  moq: number;
  leadTimeDays: number;
  stockQty: number;
  districtSlug: string;
  districtNameEn: string;
  districtNameHi: string;
  artisanPublicName: string;
  artisanPublicNameHi: string;
  primaryImage: string | null;
}

export function MarketplaceBrowser({
  items,
  total,
  districts,
  crafts,
  materials,
  locale,
  currency,
  dict,
}: {
  items: MarketProduct[];
  total: number;
  districts: Array<{ slug: string; nameEn: string; nameHi: string }>;
  crafts: Array<{ slug: string; nameEn: string; nameHi: string }>;
  materials: string[];
  locale: Locale;
  currency: DisplayCurrency;
  dict: Dictionary;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [searchInput, setSearchInput] = React.useState(sp.get("q") ?? "");

  function updateQuery(patch: Record<string, string | null>) {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    router.push(`/marketplace?${next.toString()}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({ q: searchInput.trim() || null });
  }

  async function switchCurrency(cur: DisplayCurrency) {
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency: cur }),
    });
    router.refresh();
  }

  const activeDistrict = sp.get("district") ?? "";
  const activeCraft = sp.get("craft") ?? "";
  const activeMaterial = sp.get("material") ?? "";
  const activeMaxPrice = sp.get("maxPrice") ?? "";
  const activeLead = sp.get("maxLeadTime") ?? "";
  const activeWholesale = sp.get("wholesale") === "true";
  const activeSort = sp.get("sort") ?? "featured";
  const hasActiveFilters = Boolean(
    sp.get("q") || activeDistrict || activeCraft || activeMaterial || activeMaxPrice || activeLead || activeWholesale
  );

  const FilterControls = (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="filter-district" className="text-xs font-medium text-ink">
          {dict.marketplace.district}
        </label>
        <select
          id="filter-district"
          value={activeDistrict}
          onChange={(e) => updateQuery({ district: e.target.value || null })}
          className="h-10 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
        >
          <option value="">{locale === "hi" ? "सभी जिले" : "All districts"}</option>
          {districts.map((d) => (
            <option key={d.slug} value={d.slug}>
              {locale === "hi" ? d.nameHi : d.nameEn}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="filter-craft" className="text-xs font-medium text-ink">
          {dict.marketplace.craft}
        </label>
        <select
          id="filter-craft"
          value={activeCraft}
          onChange={(e) => updateQuery({ craft: e.target.value || null })}
          className="h-10 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
        >
          <option value="">{locale === "hi" ? "सभी शिल्प" : "All crafts"}</option>
          {crafts.map((c) => (
            <option key={c.slug} value={c.slug}>
              {locale === "hi" ? c.nameHi : c.nameEn}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="filter-material" className="text-xs font-medium text-ink">
          {dict.marketplace.material}
        </label>
        <select
          id="filter-material"
          value={activeMaterial}
          onChange={(e) => updateQuery({ material: e.target.value || null })}
          className="h-10 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
        >
          <option value="">{locale === "hi" ? "सभी सामग्री" : "All materials"}</option>
          {materials.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="filter-price" className="text-xs font-medium text-ink">
          {dict.marketplace.maxPrice} (INR)
        </label>
        <select
          id="filter-price"
          value={activeMaxPrice}
          onChange={(e) => updateQuery({ maxPrice: e.target.value || null })}
          className="h-10 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
        >
          <option value="">Any price</option>
          <option value="2500">Under ₹2,500</option>
          <option value="4000">Under ₹4,000</option>
          <option value="10000">Under ₹10,000</option>
          <option value="20000">Under ₹20,000</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="filter-lead" className="text-xs font-medium text-ink">
          {dict.marketplace.maxLeadTime}
        </label>
        <select
          id="filter-lead"
          value={activeLead}
          onChange={(e) => updateQuery({ maxLeadTime: e.target.value || null })}
          className="h-10 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
        >
          <option value="">Any lead time</option>
          <option value="6">Within 6 days</option>
          <option value="10">Within 10 days</option>
          <option value="16">Within 16 days</option>
        </select>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer">
        <input
          type="checkbox"
          checked={activeWholesale}
          onChange={(e) => updateQuery({ wholesale: e.target.checked ? "true" : null })}
          className="h-4 w-4 accent-forest rounded"
        />
        <span>{dict.marketplace.wholesaleOnly}</span>
      </label>

      {hasActiveFilters && (
        <Button
          type="button"
          variant="subtle"
          size="sm"
          className="w-full"
          onClick={() => {
            setSearchInput("");
            router.push("/marketplace");
          }}
        >
          {dict.marketplace.clearFilters}
        </Button>
      )}
    </div>
  );

  const activeFilterCount = [
    sp.get("q"),
    activeDistrict,
    activeCraft,
    activeMaterial,
    activeMaxPrice,
    activeLead,
    activeWholesale ? "1" : "",
  ].filter(Boolean).length;

  return (
    <div className="space-y-8">
      {/* Search + Sort + Currency Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-border-stone">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 flex-1 max-w-md border-b border-border-stone focus-within:border-ink transition-colors">
          <Search className="h-4 w-4 text-subdued shrink-0" strokeWidth={1.5} />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={dict.marketplace.searchPlaceholder}
            aria-label="Search crafts"
            className="h-10 w-full bg-transparent text-sm text-ink placeholder:text-subdued/65 focus-visible:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                updateQuery({ q: null });
              }}
              aria-label="Clear search"
              className="text-subdued hover:text-ink p-1 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}
          <button
            type="submit"
            className="text-xs font-medium text-ink hover:text-forest whitespace-nowrap px-1 py-1 cursor-pointer"
          >
            {locale === "hi" ? "खोजें" : "Search"}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="subtle"
            size="sm"
            className="lg:hidden"
            onClick={() => setDrawerOpen(true)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
            {dict.marketplace.filters}
            {activeFilterCount > 0 && (
              <span className="tabular-nums text-forest font-semibold">({activeFilterCount})</span>
            )}
          </Button>

          <select
            aria-label="Display currency"
            value={currency}
            onChange={(e) => switchCurrency(e.target.value as DisplayCurrency)}
            className="h-9 rounded-none border-0 border-b border-border-stone bg-transparent px-0 pr-2 text-xs text-ink focus-visible:border-ink focus-visible:outline-none"
          >
            <option value="INR">INR (₹)</option>
            <option value="GBP">GBP (£ est.)</option>
            <option value="USD">USD ($ est.)</option>
            <option value="EUR">EUR (€ est.)</option>
          </select>

          <select
            aria-label={dict.marketplace.sortBy}
            value={activeSort}
            onChange={(e) => updateQuery({ sort: e.target.value === "featured" ? null : e.target.value })}
            className="h-9 rounded-none border-0 border-b border-border-stone bg-transparent px-0 pr-2 text-xs text-ink focus-visible:border-ink focus-visible:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="lead_asc">Shortest Lead Time</option>
            <option value="newest">Newest</option>
          </select>

          <span className="text-xs text-subdued tabular-nums ml-1">
            {total} {dict.marketplace.resultsCount}
          </span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3" aria-label="Catalogue filters">
          <div className="sticky top-24">{FilterControls}</div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {items.length === 0 ? (
            <div className="border-t border-b border-border-stone py-16 text-center space-y-4">
              <p className="font-serif text-3xl text-ink">{dict.marketplace.noResults}</p>
              <Button variant="outline" onClick={() => router.push("/marketplace")}>
                {dict.marketplace.clearFilters}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="group block space-y-3"
                >
                  <div className="overflow-hidden bg-linen aspect-[3/4]">
                    <img
                      src={item.primaryImage || "/images/noor-kurta.jpg"}
                      alt={locale === "hi" ? item.nameHi : item.nameEn}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-3 pt-0.5">
                    <div className="min-w-0">
                      <h3 className="font-serif text-[21px] text-ink leading-snug truncate group-hover:text-forest transition-colors">
                        {locale === "hi" ? item.nameHi : item.nameEn}
                      </h3>
                      <p className="text-xs text-subdued mt-0.5 truncate">
                        {locale === "hi" ? item.districtNameHi : item.districtNameEn} · {item.primaryMaterial}
                      </p>
                    </div>
                    <span className="text-sm text-ink tabular-nums shrink-0">
                      {formatMoneyFromPaise(item.retailPricePaise, currency)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {currency !== "INR" && (
            <p className="mt-8 text-xs text-subdued border-t border-border-stone pt-4">
              Converted {currency} prices are indicative demonstration estimates. Authoritative ledger values are stored in INR paise.
            </p>
          )}
        </div>
      </div>

      {/* Mobile Accessible Filter Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close filters"
            className="flex-1 bg-ink/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="w-80 max-w-[85vw] bg-ivory h-full p-6 border-l border-border-stone overflow-y-auto space-y-6"
          >
            <div className="flex items-center justify-between border-b border-border-stone pb-3">
              <h2 className="font-serif text-2xl text-ink">{dict.marketplace.filters}</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-[6px] hover:bg-linen"
                aria-label="Close filter drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterControls}
            <Button className="w-full" onClick={() => setDrawerOpen(false)}>
              Show {total} pieces
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
