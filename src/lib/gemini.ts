import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { getGeminiConfig } from "./config";

/**
 * Server-only Google Gemini integration using the official @google/genai SDK.
 * - Model is ALWAYS read from GEMINI_MODEL (never hardcoded).
 * - API key is ALWAYS read from GEMINI_API_KEY (never exposed to clients).
 * - Structured output is strictly validated with Zod.
 * - Fails explicitly when unconfigured or errored so UI offers manual fallback.
 */

export const ListingDraftSchema = z.object({
  titleEn: z.string().min(2).max(120),
  titleHi: z.string().min(2).max(120),
  descriptionEn: z.string().min(10).max(1200),
  descriptionHi: z.string().min(10).max(1200),
  suggestedCategory: z.string().min(2).max(80),
  suggestedTags: z.array(z.string().max(40)).max(8),
  material: z.string().min(2).max(100),
  estimatedProductionDays: z.number().int().min(1).max(120),
  missingInformation: z.array(z.string().max(200)).max(10),
  safetyReminder: z.string().max(300),
});

export type ListingDraft = z.infer<typeof ListingDraftSchema>;

export const WholesaleInterpretationSchema = z.object({
  summary: z.string().max(300),
  craftName: z.string().nullable(),
  districtName: z.string().nullable(),
  quantity: z.number().int().positive().nullable(),
  material: z.string().nullable(),
  qualityTier: z.enum(["Standard", "Premium", "Heirloom"]).nullable(),
  deliveryWindowDays: z.number().int().min(1).max(365).nullable(),
  maxUnitBudgetInr: z.number().positive().nullable(),
  destinationCity: z.string().nullable(),
  destinationCountry: z.string().nullable(),
  missingFields: z.array(z.string()).max(10),
});

export type WholesaleInterpretation = z.infer<typeof WholesaleInterpretationSchema>;

export const TranslationSchema = z.object({
  translatedText: z.string().min(1).max(2000),
  sourceLanguage: z.string(),
  targetLanguage: z.string(),
});

export type AiCallResult<T> =
  | { status: "ok"; data: T; model: string }
  | { status: "unavailable"; reason: string }
  | { status: "error"; reason: string };

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  return trimmed;
}

async function callGeminiStructured<T>(
  prompt: string,
  schema: z.ZodType<T>,
  systemInstruction: string
): Promise<AiCallResult<T>> {
  const config = getGeminiConfig();
  if (!config.configured || !config.apiKey || !config.model) {
    return {
      status: "unavailable",
      reason:
        config.reason ||
        "Gemini AI is not configured on this server. Set GEMINI_API_KEY and GEMINI_MODEL to enable AI assistance.",
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: config.apiKey });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await ai.models.generateContent({
        model: config.model,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.2,
          abortSignal: controller.signal,
        },
      });

      const text = response.text;
      if (!text) {
        return { status: "error", reason: "Gemini returned an empty response." };
      }

      const parsedJson = JSON.parse(extractJsonText(text));
      const validated = schema.safeParse(parsedJson);
      if (!validated.success) {
        return {
          status: "error",
          reason: `Structured output validation failed: ${validated.error.issues[0]?.message ?? "invalid format"}`,
        };
      }
      return { status: "ok", data: validated.data, model: config.model };
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown Gemini API error";
    if (msg.toLowerCase().includes("abort")) {
      return { status: "error", reason: "AI request timed out after 15 seconds. Continue manually." };
    }
    return { status: "error", reason: `Gemini request failed: ${msg}` };
  }
}

export async function generateListingDraft(
  artisanInput: string,
  districtHint?: string
): Promise<AiCallResult<ListingDraft>> {
  const systemInstruction = `You assist traditional Uttar Pradesh artisans in drafting honest product listings for TAANA.
STRICT RULES:
- Return ONLY valid JSON matching the requested schema.
- NEVER invent Geographical Indication (GI) status, certifications, awards, government approval, material purity percentages, customer reviews, historical claims, or sustainability badges.
- If dimensions, exact fabric weight, price, stock, or care instructions are not stated, list them inside missingInformation.
- Keep English and Hindi descriptions grounded solely in the artisan's input.`;

  const prompt = `Artisan note (may be in Hindi or English):
"""${artisanInput.slice(0, 1200)}"""
District hint (only if supplied): ${districtHint ?? "not specified"}

Return JSON with keys:
titleEn, titleHi, descriptionEn, descriptionHi, suggestedCategory, suggestedTags (array), material, estimatedProductionDays (integer), missingInformation (array), safetyReminder.`;

  return callGeminiStructured(prompt, ListingDraftSchema, systemInstruction);
}

export async function interpretWholesaleRequest(
  buyerPrompt: string
): Promise<AiCallResult<WholesaleInterpretation>> {
  const systemInstruction = `You parse natural-language wholesale craft enquiries into structured fields for a deterministic capacity engine.
STRICT RULES:
- Return ONLY valid JSON matching the schema.
- NEVER fabricate quantities, budgets, or deadlines the buyer did not state; set them to null and include them in missingFields.
- Never promise delivery feasibility or quote prices.`;

  const prompt = `Buyer enquiry:
"""${buyerPrompt.slice(0, 1500)}"""

Return JSON with keys:
summary, craftName (string|null), districtName (string|null), quantity (integer|null), material (string|null), qualityTier ("Standard"|"Premium"|"Heirloom"|null), deliveryWindowDays (integer|null), maxUnitBudgetInr (number|null), destinationCity (string|null), destinationCountry (string|null), missingFields (string[]).`;

  return callGeminiStructured(prompt, WholesaleInterpretationSchema, systemInstruction);
}

export async function translateArtisanMessage(
  text: string,
  targetLanguage: "en" | "hi"
): Promise<AiCallResult<z.infer<typeof TranslationSchema>>> {
  const systemInstruction =
    "You translate short buyer-artisan commerce messages accurately and politely between English and natural everyday Hindi. Preserve all numbers, dates, and quantities verbatim. Return JSON with keys: translatedText, sourceLanguage, targetLanguage.";
  const prompt = `Translate to ${targetLanguage === "hi" ? "natural conversational Hindi (Devanagari)" : "clear simple English"}:
"""${text.slice(0, 1500)}"""`;
  return callGeminiStructured(prompt, TranslationSchema, systemInstruction);
}

const ExplanationSchema = z.object({
  explanation: z.string().min(5).max(1200),
});

export async function explainAllocationResult(
  deterministicSummaryJson: string,
  targetLanguage: "en" | "hi"
): Promise<AiCallResult<{ explanation: string }>> {
  const systemInstruction = `You explain a deterministic wholesale capacity allocation plan clearly in ${
    targetLanguage === "hi" ? "natural Hindi (Devanagari)" : "concise English"
  }.
STRICT RULES:
- Copy every quantity, date, workshop name, and price EXACTLY from the provided JSON.
- Do NOT perform new arithmetic or change any number.
- Return JSON with a single key: explanation.`;

  const prompt = `Deterministic allocation result JSON:
${deterministicSummaryJson.slice(0, 4000)}`;

  return callGeminiStructured(prompt, ExplanationSchema, systemInstruction);
}
