# Gemini AI Integration

![Gemini AI Integration & Guardrail Architecture](./diagrams/11-gemini-ai-integration.png)

## SDK & Configuration

- Official SDK: `@google/genai` (server-side only in [`src/lib/gemini.ts`](../src/lib/gemini.ts)).
- Environment variables: `GEMINI_API_KEY` and `GEMINI_MODEL` (never hardcoded, never prefixed with `NEXT_PUBLIC_`).
- Timeout: 15-second `AbortController`.
- Output validation: Strict Zod schemas rejecting malformed JSON before returning to the UI.

## Four Targeted Workflows

1. **Product Listing Assistant** (`/api/ai/listing-assistant`): Turns short Hindi notes (`"सफेद सूती कुर्ता, हाथ की चिकनकारी, बनाने में 5 दिन लगते हैं"`) into structured English/Hindi drafts plus `missingInformation`. Anti-fabrication system instructions forbid inventing GI tags, purity, awards, reviews, or government endorsements. Human approval is always required.
2. **Wholesale Request Interpreter** (`/api/ai/wholesale-interpret`): Converts natural-language boutique enquiries into validated fields for the deterministic allocation engine without inventing missing quantities or budgets.
3. **Artisan Communication Translator** (`/api/ai/translate`): Translates short buyer-artisan notes between English and natural Hindi while preserving numbers and dates.
4. **Allocation Explanation** (`/api/ai/allocation-explain`): Explains the deterministic engine's output in English or Hindi without changing any number.

## Graceful Unavailable State

When `GEMINI_API_KEY` or `GEMINI_MODEL` is unset, every AI endpoint returns HTTP `503` with `{ status: "unavailable", reason }`. The UI displays an honest notice and leaves every manual workflow completely functional.
