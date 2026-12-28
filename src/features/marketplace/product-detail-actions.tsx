"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductDetailActions({
  productId,
  productSlug,
  stockQty,
  variants,
  isSignedIn,
  initialSaved,
}: {
  productId: string;
  productSlug: string;
  stockQty: number;
  variants: Array<{ id: string; label: string; stockQty: number }>;
  isSignedIn: boolean;
  initialSaved: boolean;
}) {
  const router = useRouter();
  const [selectedVariant, setSelectedVariant] = React.useState(variants[0]?.label ?? "");
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(initialSaved);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function addToBag(goToCheckout = false) {
    if (!isSignedIn) {
      router.push(`/login?next=/products/${productSlug}`);
      return;
    }
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: 1,
          variantLabel: selectedVariant || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not add item to bag.");
        return;
      }
      router.refresh();
      if (goToCheckout) {
        router.push("/buyer/saved?tab=bag");
      } else {
        setFeedback("Added to your shopping bag.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleWishlist() {
    if (!isSignedIn) {
      router.push(`/login?next=/products/${productSlug}`);
      return;
    }
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { saved: boolean };
      setSaved(data.saved);
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      {variants.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-ink">Select size / option</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariant(v.label)}
                className={`min-w-[48px] px-4 py-2 text-xs rounded-[2px] border transition-colors cursor-pointer ${
                  selectedVariant === v.label
                    ? "border-ink bg-ink text-ivory font-medium"
                    : "border-border-stone bg-transparent text-charcoal hover:border-ink"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <Button
          type="button"
          size="lg"
          className="flex-1"
          disabled={saving || stockQty <= 0}
          onClick={() => addToBag(false)}
        >
          <ShoppingBag className="h-4 w-4" />
          {stockQty <= 0 ? "Currently unavailable" : saving ? "Adding…" : "Add to Bag"}
        </Button>
        <Button
          type="button"
          variant="accent"
          size="lg"
          className="flex-1"
          disabled={saving || stockQty <= 0}
          onClick={() => addToBag(true)}
        >
          Buy Now (Demo)
        </Button>
        <Button
          type="button"
          variant="subtle"
          size="icon"
          className="h-12 w-12 shrink-0"
          onClick={toggleWishlist}
          aria-label={saved ? "Remove from saved" : "Save piece"}
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-terracotta text-terracotta" : "text-charcoal"}`} />
        </Button>
      </div>

      <Button asChild variant="outline" size="default" className="w-full">
        <Link href={`/wholesale?product=${productSlug}`}>Request Wholesale Quote</Link>
      </Button>

      {feedback && (
        <p className="text-xs text-forest flex items-center gap-1.5" role="status">
          <Check className="h-3.5 w-3.5" />
          {feedback} <Link href="/buyer/saved?tab=bag" className="underline underline-offset-2 ml-1">View bag</Link>
        </p>
      )}
      {error && (
        <p className="text-xs text-terracotta" role="alert">{error}</p>
      )}
    </div>
  );
}
