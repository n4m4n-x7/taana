"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

interface DraftProps {
  mode: "create" | "edit";
  productId?: string;
  workshopId?: string;
  locale: "en" | "hi";
  initial?: {
    nameEn: string;
    nameHi: string;
    category: string;
    materials: string;
    primaryMaterial: string;
    dimensions: string;
    retailPriceInr: number;
    wholesalePriceInr: number;
    moq: number;
    leadTimeDays: number;
    stockQty: number;
    storyEn: string;
    storyHi: string;
    imageUrl: string;
  };
}

export function ArtisanProductFormClient({
  mode,
  productId,
  workshopId,
  locale,
  initial,
}: DraftProps) {
  const router = useRouter();
  const [aiPrompt, setAiPrompt] = React.useState(
    locale === "hi"
      ? "सफेद सूती कुर्ता, हाथ की चिकनकारी, बनाने में 5 दिन लगते हैं"
      : ""
  );
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiBanner, setAiBanner] = React.useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [missingInfo, setMissingInfo] = React.useState<string[]>([]);

  const [nameEn, setNameEn] = React.useState(initial?.nameEn ?? "");
  const [nameHi, setNameHi] = React.useState(initial?.nameHi ?? "");
  const [category, setCategory] = React.useState(initial?.category ?? "Kurtas");
  const [materials, setMaterials] = React.useState(initial?.materials ?? "100% handloom cotton");
  const [primaryMaterial, setPrimaryMaterial] = React.useState(initial?.primaryMaterial ?? "Cotton");
  const [dimensions, setDimensions] = React.useState(initial?.dimensions ?? "Standard handcrafted sizing");
  const [retailPriceInr, setRetailPriceInr] = React.useState(initial?.retailPriceInr ?? 3500);
  const [wholesalePriceInr, setWholesalePriceInr] = React.useState(initial?.wholesalePriceInr ?? 2150);
  const [moq, setMoq] = React.useState(initial?.moq ?? 10);
  const [leadTimeDays, setLeadTimeDays] = React.useState(initial?.leadTimeDays ?? 5);
  const [stockQty, setStockQty] = React.useState(initial?.stockQty ?? 4);
  const [storyEn, setStoryEn] = React.useState(initial?.storyEn ?? "");
  const [storyHi, setStoryHi] = React.useState(initial?.storyHi ?? "");
  const [imageUrl, setImageUrl] = React.useState(initial?.imageUrl ?? "/images/noor-kurta.jpg");
  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function runAiAssistant() {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiBanner(null);
    setMissingInfo([]);
    try {
      const res = await fetch("/api/ai/listing-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: aiPrompt }),
      });
      const json = (await res.json()) as {
        status: string;
        reason?: string;
        data?: {
          titleEn: string;
          titleHi: string;
          descriptionEn: string;
          descriptionHi: string;
          suggestedCategory: string;
          material: string;
          estimatedProductionDays: number;
          missingInformation: string[];
          safetyReminder: string;
        };
      };
      if (json.status === "ok" && json.data) {
        setNameEn(json.data.titleEn);
        setNameHi(json.data.titleHi);
        setStoryEn(json.data.descriptionEn);
        setStoryHi(json.data.descriptionHi);
        setCategory(json.data.suggestedCategory);
        setMaterials(json.data.material);
        setLeadTimeDays(json.data.estimatedProductionDays);
        setMissingInfo(json.data.missingInformation);
        setAiBanner({
          tone: "ok",
          text: `Draft prepared for your review. ${json.data.safetyReminder || "Verify every detail before saving."}`,
        });
      } else {
        setAiBanner({
          tone: "warn",
          text:
            json.reason ||
            (locale === "hi"
              ? "AI सहायक अभी उपलब्ध नहीं है। आप नीचे मैन्युअल फ़ॉर्म में विवरण भर सकते हैं।"
              : "Gemini AI assistant is unavailable right now. Continue filling the manual form below."),
        });
      }
    } catch {
      setAiBanner({
        tone: "warn",
        text: "Could not reach AI assistant. Manual listing remains fully available below.",
      });
    } finally {
      setAiLoading(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/artisan/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
        return;
      }
      setImageUrl(data.url);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const endpoint = mode === "edit" && productId ? `/api/artisan/products/${productId}` : "/api/artisan/products";
      const method = mode === "edit" ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workshopId,
          nameEn,
          nameHi,
          category,
          materials,
          primaryMaterial,
          dimensions,
          retailPriceInr: Number(retailPriceInr),
          wholesalePriceInr: Number(wholesalePriceInr),
          moq: Number(moq),
          leadTimeDays: Number(leadTimeDays),
          stockQty: Number(stockQty),
          storyEn,
          storyHi,
          imageUrl,
          issuePassport: mode === "create",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not save product.");
        return;
      }
      router.push("/artisan/products");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Feature A: Optional Gemini Listing Assistant */}
      {mode === "create" && (
        <div className="border-t border-b border-border-stone py-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-sans text-sm font-semibold text-ink">
              {locale === "hi" ? "वैकल्पिक AI विवरण सहायक" : "Optional listing draft helper (Gemini AI)"}
            </h2>
            <span className="text-[11px] text-subdued">
              {locale === "hi" ? "बिना आपकी मंज़ूरी के प्रकाशित नहीं होगा" : "Review required before publishing"}
            </span>
          </div>
          <Textarea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="सफेद सूती कुर्ता, हाथ की चिकनकारी, बनाने में 5 दिन लगते हैं"
            className="min-h-[84px] text-base"
          />
          <Button type="button" variant="outline" size="touch" className="w-full sm:w-auto" onClick={runAiAssistant} disabled={aiLoading}>
            {aiLoading
              ? locale === "hi" ? "ड्राफ़्ट तैयार हो रहा है…" : "Drafting…"
              : locale === "hi" ? "विवरण ड्राफ़्ट बनाएं" : "Generate structured draft"}
          </Button>
          {aiBanner && (
            <div
              role="status"
              className={`border-l-2 pl-3 py-1 text-xs flex items-start gap-2 ${
                aiBanner.tone === "ok"
                  ? "border-forest text-forest"
                  : "border-brass text-[#7A4E16]"
              }`}
            >
              {aiBanner.tone === "ok" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              <span>{aiBanner.text}</span>
            </div>
          )}
          {missingInfo.length > 0 && (
            <p className="text-xs text-charcoal border-l-2 border-border-stone pl-3 py-0.5">
              <strong>Please confirm missing details:</strong> {missingInfo.join(" · ")}
            </p>
          )}
        </div>
      )}

      {/* Manual Listing Form (always usable) */}
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="prod-name-hi">{locale === "hi" ? "उत्पाद का नाम (हिंदी)" : "Product name (Hindi)"}</Label>
            <Input id="prod-name-hi" required value={nameHi} onChange={(e) => setNameHi(e.target.value)} className="h-12 text-base" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-name-en">{locale === "hi" ? "उत्पाद का नाम (English)" : "Product name (English)"}</Label>
            <Input id="prod-name-en" required value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="h-12 text-base" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-cat">{locale === "hi" ? "श्रेणी" : "Category"}</Label>
            <Input id="prod-cat" required value={category} onChange={(e) => setCategory(e.target.value)} className="h-12" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-mat-key">{locale === "hi" ? "मुख्य सामग्री" : "Primary material"}</Label>
            <select
              id="prod-mat-key"
              value={primaryMaterial}
              onChange={(e) => setPrimaryMaterial(e.target.value)}
              className="h-12 w-full rounded-none border-0 border-b border-border-stone bg-transparent px-0 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
            >
              {["Cotton", "Silk", "Georgette", "Brass", "Wool", "Glass", "Oil", "Wood", "Clay"].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prod-materials">{locale === "hi" ? "कपड़ा / सामग्री का विवरण" : "Materials description"}</Label>
            <Input id="prod-materials" required value={materials} onChange={(e) => setMaterials(e.target.value)} className="h-12" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-retail">{locale === "hi" ? "खुदरा कीमत (INR)" : "Retail price (INR)"}</Label>
            <Input id="prod-retail" type="number" min={1} required value={retailPriceInr} onChange={(e) => setRetailPriceInr(Number(e.target.value))} className="h-12 tabular-nums" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-wholesale">{locale === "hi" ? "थोक कीमत (INR)" : "Wholesale unit price (INR)"}</Label>
            <Input id="prod-wholesale" type="number" min={1} required value={wholesalePriceInr} onChange={(e) => setWholesalePriceInr(Number(e.target.value))} className="h-12 tabular-nums" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-stock">{locale === "hi" ? "उपलब्ध स्टॉक" : "Ready stock"}</Label>
            <Input id="prod-stock" type="number" min={0} required value={stockQty} onChange={(e) => setStockQty(Number(e.target.value))} className="h-12 tabular-nums" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-lead">{locale === "hi" ? "बनाने में दिन" : "Production time (days)"}</Label>
            <Input id="prod-lead" type="number" min={1} required value={leadTimeDays} onChange={(e) => setLeadTimeDays(Number(e.target.value))} className="h-12 tabular-nums" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-moq">{locale === "hi" ? "न्यूनतम थोक संख्या (MOQ)" : "MOQ (wholesale)"}</Label>
            <Input id="prod-moq" type="number" min={1} required value={moq} onChange={(e) => setMoq(Number(e.target.value))} className="h-12 tabular-nums" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-dims">{locale === "hi" ? "माप / साइज़" : "Dimensions / sizing"}</Label>
            <Input id="prod-dims" value={dimensions} onChange={(e) => setDimensions(e.target.value)} className="h-12" />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prod-story-hi">{locale === "hi" ? "हिंदी में संक्षिप्त विवरण" : "Description (Hindi)"}</Label>
            <Textarea id="prod-story-hi" value={storyHi} onChange={(e) => setStoryHi(e.target.value)} className="text-base" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prod-story-en">{locale === "hi" ? "English विवरण" : "Description (English)"}</Label>
            <Textarea id="prod-story-en" required value={storyEn} onChange={(e) => setStoryEn(e.target.value)} />
          </div>

          {/* Image Upload */}
          <div className="space-y-3 sm:col-span-2 border-t border-border-stone pt-5">
            <Label htmlFor="prod-upload">{locale === "hi" ? "उत्पाद की फ़ोटो अपलोड करें" : "Product photograph"}</Label>
            <div className="flex flex-wrap items-center gap-4">
              <img src={imageUrl} alt="Preview" className="h-24 w-20 object-cover bg-linen" />
              <label className="inline-flex items-center gap-2 rounded-[2px] border border-border-stone bg-transparent px-4 py-3 text-sm font-medium text-ink cursor-pointer hover:border-ink transition-colors">
                <Upload className="h-4 w-4" strokeWidth={1.5} />
                {uploading ? (locale === "hi" ? "अपलोड हो रहा है…" : "Uploading…") : locale === "hi" ? "फ़ोटो चुनें (JPG/PNG/WebP)" : "Choose image (JPG/PNG/WebP)"}
                <input id="prod-upload" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
        </div>

        {error && <p className="text-xs text-terracotta" role="alert">{error}</p>}

        <Button type="submit" size="touch" className="w-full sm:w-auto" disabled={submitting}>
          {submitting
            ? locale === "hi" ? "सहेजा जा रहा है…" : "Saving…"
            : mode === "create"
              ? locale === "hi" ? "उत्पाद सहेजें और पासपोर्ट बनाएं" : "Save product & issue self-declared passport"
              : locale === "hi" ? "बदलाव सहेजें" : "Save changes"}
        </Button>
      </form>
    </div>
  );
}
