"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

interface OptionItem {
  id: string;
  nameEn: string;
  slug: string;
  districtId?: string;
}

export function WholesaleRequestForm({
  crafts,
  districts,
  isSignedIn,
  defaultCraftId,
  defaultDistrictId,
  defaultTitle,
}: {
  crafts: OptionItem[];
  districts: Array<{ id: string; nameEn: string; slug: string }>;
  isSignedIn: boolean;
  defaultCraftId?: string;
  defaultDistrictId?: string;
  defaultTitle?: string;
}) {
  const router = useRouter();
  const [naturalText, setNaturalText] = React.useState("");
  const [aiStatus, setAiStatus] = React.useState<string | null>(null);
  const [aiBusy, setAiBusy] = React.useState(false);

  const [buyerOrganisation, setBuyerOrganisation] = React.useState("Portobello Loom Boutique");
  const [destinationCountry, setDestinationCountry] = React.useState("United Kingdom");
  const [destinationCity, setDestinationCity] = React.useState("London");
  const [craftId, setCraftId] = React.useState(defaultCraftId || crafts[0]?.id || "");
  const [districtId, setDistrictId] = React.useState(defaultDistrictId || districts[0]?.id || "");
  const [title, setTitle] = React.useState(defaultTitle || "60 Hand-Embroidered Chikankari Cotton Kurtas");
  const [quantity, setQuantity] = React.useState(60);
  const [requiredMaterial, setRequiredMaterial] = React.useState("Cotton");
  const [requiredQualityTier, setRequiredQualityTier] = React.useState<"Standard" | "Premium" | "Heirloom">("Premium");
  const [maxUnitBudgetInr, setMaxUnitBudgetInr] = React.useState(2500);
  const [deliveryWindowDays, setDeliveryWindowDays] = React.useState(30);
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [created, setCreated] = React.useState<{ id: string; requestCode: string } | null>(null);

  async function interpretWithAi() {
    if (!isSignedIn) {
      router.push("/login?next=/wholesale");
      return;
    }
    if (!naturalText.trim()) return;
    setAiBusy(true);
    setAiStatus(null);
    try {
      const res = await fetch("/api/ai/wholesale-interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: naturalText }),
      });
      const json = (await res.json()) as {
        status: string;
        reason?: string;
        data?: {
          quantity: number | null;
          material: string | null;
          qualityTier: "Standard" | "Premium" | "Heirloom" | null;
          deliveryWindowDays: number | null;
          maxUnitBudgetInr: number | null;
          destinationCity: string | null;
          destinationCountry: string | null;
          missingFields: string[];
          summary: string;
        };
      };
      if (json.status === "ok" && json.data) {
        if (json.data.quantity) setQuantity(json.data.quantity);
        if (json.data.material) setRequiredMaterial(json.data.material);
        if (json.data.qualityTier) setRequiredQualityTier(json.data.qualityTier);
        if (json.data.deliveryWindowDays) setDeliveryWindowDays(json.data.deliveryWindowDays);
        if (json.data.maxUnitBudgetInr) setMaxUnitBudgetInr(json.data.maxUnitBudgetInr);
        if (json.data.destinationCity) setDestinationCity(json.data.destinationCity);
        if (json.data.destinationCountry) setDestinationCountry(json.data.destinationCountry);
        setAiStatus(
          `Structured brief updated from Gemini. ${
            json.data.missingFields.length > 0
              ? `Please confirm missing fields: ${json.data.missingFields.join(", ")}.`
              : "Review all numbers before submitting."
          }`
        );
      } else {
        setAiStatus(json.reason || "Gemini AI unavailable — fill the structured brief manually below.");
      }
    } finally {
      setAiBusy(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isSignedIn) {
      router.push("/login?next=/wholesale");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/wholesale/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerOrganisation,
          destinationCountry,
          destinationCity,
          craftId,
          districtId,
          title,
          quantity: Number(quantity),
          requiredMaterial,
          requiredQualityTier,
          maxUnitBudgetInr: Number(maxUnitBudgetInr),
          deliveryWindowDays: Number(deliveryWindowDays),
          naturalLanguageSource: naturalText || null,
          notes: notes || null,
        }),
      });
      const data = (await res.json()) as { id?: string; requestCode?: string; error?: string };
      if (!res.ok || !data.id || !data.requestCode) {
        setError(data.error || "Could not submit wholesale request.");
        return;
      }
      setCreated({ id: data.id, requestCode: data.requestCode });
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <div className="border-t-2 border-t-forest border-b border-b-border-stone py-6 space-y-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-forest shrink-0 mt-1" strokeWidth={1.6} />
          <div className="space-y-1.5">
            <h3 className="font-serif text-3xl text-ink">Wholesale request submitted</h3>
            <p className="font-mono text-sm font-medium text-forest">{created.requestCode}</p>
            <p className="text-sm text-charcoal/85 leading-relaxed max-w-lg">
              Your brief is saved in PostgreSQL and visible in your buyer quotes ledger and the cooperative allocation desk.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild>
            <Link href="/buyer/quotes">View in buyer quotes</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/demo">Switch to cooperative manager</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Optional Brief Interpreter — quiet hairline helper */}
      <details className="border-b border-border-stone pb-5 group">
        <summary className="cursor-pointer flex items-center justify-between gap-4 text-xs font-medium text-ink list-none">
          <span>Optional: parse a plain-English brief (Gemini AI)</span>
          <span className="text-subdued font-normal">Never computes quantities or prices</span>
        </summary>
        <div className="pt-4 space-y-3">
          <Textarea
            value={naturalText}
            onChange={(e) => setNaturalText(e.target.value)}
            placeholder='Example: "I need 40 white embroidered kurtas for my London boutique next month."'
            className="min-h-[76px]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" size="sm" onClick={interpretWithAi} disabled={aiBusy || !naturalText.trim()}>
              {aiBusy ? "Interpreting…" : "Parse brief into fields"}
            </Button>
            {aiStatus && (
              <span className="text-xs text-charcoal inline-flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 text-brass shrink-0" strokeWidth={1.5} />
                {aiStatus}
              </span>
            )}
          </div>
        </div>
      </details>

      {/* Deterministic Structured Form */}
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl text-ink">Structured wholesale brief</h2>
          <span className="text-[11px] text-subdued tabular-nums">
            Est. max merchandise ₹{(Number(quantity || 0) * Number(maxUnitBudgetInr || 0)).toLocaleString("en-IN")}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="whl-title">Request title</Label>
            <Input id="whl-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="whl-org">Organisation / boutique</Label>
            <Input id="whl-org" required value={buyerOrganisation} onChange={(e) => setBuyerOrganisation(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="whl-city">Destination city</Label>
              <Input id="whl-city" required value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="whl-country">Country</Label>
              <Input id="whl-country" required value={destinationCountry} onChange={(e) => setDestinationCountry(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="whl-district">ODOP District</Label>
            <select
              id="whl-district"
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="h-11 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
            >
              {districts.map((d) => (
                <option key={d.id} value={d.id}>{d.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="whl-craft">Craft</Label>
            <select
              id="whl-craft"
              value={craftId}
              onChange={(e) => setCraftId(e.target.value)}
              className="h-11 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
            >
              {crafts.map((c) => (
                <option key={c.id} value={c.id}>{c.nameEn}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="whl-qty">Quantity (pieces)</Label>
            <Input
              id="whl-qty"
              type="number"
              min={1}
              max={2000}
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="whl-window">Delivery window (days)</Label>
            <Input
              id="whl-window"
              type="number"
              min={3}
              max={180}
              required
              value={deliveryWindowDays}
              onChange={(e) => setDeliveryWindowDays(Number(e.target.value))}
              className="tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="whl-budget">Max unit budget (INR)</Label>
            <Input
              id="whl-budget"
              type="number"
              min={100}
              required
              value={maxUnitBudgetInr}
              onChange={(e) => setMaxUnitBudgetInr(Number(e.target.value))}
              className="tabular-nums"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="whl-mat">Material</Label>
              <Input
                id="whl-mat"
                required
                value={requiredMaterial}
                onChange={(e) => setRequiredMaterial(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="whl-tier">Quality tier</Label>
              <select
                id="whl-tier"
                value={requiredQualityTier}
                onChange={(e) => setRequiredQualityTier(e.target.value as "Standard" | "Premium" | "Heirloom")}
                className="h-11 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
              >
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="Heirloom">Heirloom</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="whl-notes">Packaging / export notes</Label>
            <Textarea
              id="whl-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Size ratio, woven hangtag preference, HS code notes, or shipping terms."
            />
          </div>
        </div>

        {error && (
          <p className="text-xs text-terracotta border-l-2 border-terracotta pl-3 py-0.5" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border-stone">
          <p className="text-xs text-subdued">
            {isSignedIn
              ? "Submitting records your brief for deterministic allocation."
              : "You will be asked to sign in or pick a demo role before saving."}
          </p>
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit wholesale request"}
          </Button>
        </div>
      </form>
    </div>
  );
}
