"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBag, Heart, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { computeExportEstimatePaise, formatInrExact } from "@/lib/money";

export interface BagRow {
  id: string;
  productId: string;
  variantLabel: string | null;
  quantity: number;
  slug: string;
  nameEn: string;
  retailPricePaise: number;
  primaryImage: string | null;
}

export interface WishRow {
  id: string;
  productId: string;
  slug: string;
  nameEn: string;
  retailPricePaise: number;
  primaryImage: string | null;
}

export function SavedAndBagClient({
  bag,
  saved,
  defaultTab,
  defaultCountry,
  defaultCity,
}: {
  bag: BagRow[];
  saved: WishRow[];
  defaultTab: string;
  defaultCountry: string;
  defaultCity: string;
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"bag" | "saved">(defaultTab === "saved" ? "saved" : "bag");
  const [country, setCountry] = React.useState(defaultCountry || "United Kingdom");
  const [city, setCity] = React.useState(defaultCity || "London");
  const [address, setAddress] = React.useState("Demo destination — simulated checkout");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [orderCreated, setOrderCreated] = React.useState<{ id: string; orderNumber: string } | null>(null);

  const subtotalPaise = bag.reduce((s, b) => s + b.retailPricePaise * b.quantity, 0);
  const estimate = computeExportEstimatePaise(subtotalPaise, country);

  async function removeFromBag(productId: string) {
    await fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, { method: "DELETE" });
    router.refresh();
  }

  async function removeSaved(productId: string) {
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    router.refresh();
  }

  async function checkoutDemo(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationCountry: country,
          destinationCity: city,
          shippingAddressSummary: address,
          currencyDisplay: country.toLowerCase().includes("kingdom") ? "GBP" : "INR",
        }),
      });
      const data = (await res.json()) as { order?: { id: string; orderNumber: string }; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Checkout failed.");
        return;
      }
      setOrderCreated(data.order);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-border-stone pb-3">
        <Button size="sm" variant={tab === "bag" ? "default" : "subtle"} onClick={() => setTab("bag")}>
          <ShoppingBag className="h-3.5 w-3.5" /> Shopping Bag ({bag.length})
        </Button>
        <Button size="sm" variant={tab === "saved" ? "default" : "subtle"} onClick={() => setTab("saved")}>
          <Heart className="h-3.5 w-3.5" /> Saved Pieces ({saved.length})
        </Button>
      </div>

      {orderCreated && (
        <div className="rounded-[10px] border border-forest/30 bg-[#E6F1ED] p-6 space-y-3" role="status">
          <div className="flex items-start gap-2.5 text-forest">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Simulated demonstration order placed</p>
              <p className="font-mono text-xs mt-0.5">{orderCreated.orderNumber} · No real payment charged.</p>
            </div>
          </div>
          <Button asChild size="sm">
            <Link href={`/buyer/orders/${orderCreated.id}`}>Open order timeline</Link>
          </Button>
        </div>
      )}

      {tab === "bag" ? (
        bag.length === 0 ? (
          <div className="rounded-[8px] border border-border-stone bg-white p-10 text-center space-y-3">
            <p className="font-serif text-2xl text-ink">Your shopping bag is empty</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/marketplace">Explore the collection</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 divide-y divide-border-stone rounded-[8px] border border-border-stone bg-white">
              {bag.map((item) => (
                <div key={item.id} className="p-4 sm:p-5 flex items-center gap-4">
                  <img
                    src={item.primaryImage || "/images/noor-kurta.jpg"}
                    alt={item.nameEn}
                    className="h-20 w-16 object-cover rounded-[6px] border border-border-stone bg-linen shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.slug}`} className="font-serif text-xl text-ink hover:text-forest truncate block">
                      {item.nameEn}
                    </Link>
                    <p className="text-xs text-subdued mt-0.5">
                      Qty {item.quantity} {item.variantLabel ? `· ${item.variantLabel}` : ""}
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums">
                    {formatInrExact(item.retailPricePaise * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromBag(item.productId)}
                    className="p-1.5 text-subdued hover:text-terracotta cursor-pointer"
                    aria-label={`Remove ${item.nameEn}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={checkoutDemo}
              className="lg:col-span-5 rounded-[8px] border border-border-stone bg-white p-6 space-y-4"
            >
              <div className="space-y-1">
                <h3 className="font-serif text-2xl text-ink">Simulated checkout</h3>
                <p className="text-xs text-terracotta font-medium">
                  Demonstration ledger only — no real money or card is charged.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="chk-country" className="text-xs">Country</Label>
                  <Input id="chk-country" required value={country} onChange={(e) => setCountry(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="chk-city" className="text-xs">City</Label>
                  <Input id="chk-city" required value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="chk-addr" className="text-xs">Address note</Label>
                <Input id="chk-addr" required value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>

              <dl className="space-y-2 text-xs border-t border-b border-border-stone py-3">
                <div className="flex justify-between">
                  <dt className="text-subdued">Merchandise subtotal</dt>
                  <dd className="tabular-nums font-medium">{formatInrExact(subtotalPaise)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-subdued">Estimated shipping</dt>
                  <dd className="tabular-nums">{formatInrExact(estimate.shippingPaise)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-subdued">Estimated duties & tax</dt>
                  <dd className="tabular-nums">{formatInrExact(estimate.dutiesTaxPaise)}</dd>
                </div>
                <div className="flex justify-between text-sm font-semibold text-ink pt-2 border-t border-border-stone/70">
                  <dt>Estimated total (INR)</dt>
                  <dd className="tabular-nums">{formatInrExact(estimate.totalPaise)}</dd>
                </div>
              </dl>
              <p className="text-[11px] text-subdued leading-relaxed">{estimate.disclaimer}</p>
              {error && <p className="text-xs text-terracotta" role="alert">{error}</p>}
              <Button type="submit" variant="accent" className="w-full" disabled={submitting}>
                {submitting ? "Placing demo order…" : "Place simulated demo order"}
              </Button>
            </form>
          </div>
        )
      ) : saved.length === 0 ? (
        <div className="rounded-[8px] border border-border-stone bg-white p-10 text-center space-y-3">
          <p className="font-serif text-2xl text-ink">No saved pieces yet</p>
          <Button asChild variant="outline" size="sm">
            <Link href="/marketplace">Browse crafts</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((w) => (
            <div key={w.id} className="rounded-[8px] border border-border-stone bg-white overflow-hidden">
              <Link href={`/products/${w.slug}`}>
                <img
                  src={w.primaryImage || "/images/noor-kurta.jpg"}
                  alt={w.nameEn}
                  className="aspect-[3/4] w-full object-cover"
                />
              </Link>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/products/${w.slug}`} className="font-serif text-lg text-ink truncate block hover:text-forest">
                    {w.nameEn}
                  </Link>
                  <p className="text-xs tabular-nums text-subdued">{formatInrExact(w.retailPricePaise)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSaved(w.productId)}
                  className="text-xs text-terracotta hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
