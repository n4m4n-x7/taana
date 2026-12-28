"use client";

import * as React from "react";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

export function TranslateHelperClient({ locale }: { locale: "en" | "hi" }) {
  const [text, setText] = React.useState("");
  const [output, setOutput] = React.useState<string | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function translate(target: "en" | "hi") {
    if (!text.trim()) return;
    setBusy(true);
    setNote(null);
    setOutput(null);
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, targetLanguage: target }),
      });
      const json = (await res.json()) as {
        status: string;
        reason?: string;
        data?: { translatedText: string };
      };
      if (json.status === "ok" && json.data) {
        setOutput(json.data.translatedText);
      } else {
        setNote(json.reason || "Translation service unconfigured (manual Hindi/English workflow active).");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-[10px] border border-border-stone bg-linen/45 p-5 space-y-3">
      <p className="text-xs font-medium text-ink inline-flex items-center gap-1.5">
        <Languages className="h-4 w-4 text-forest" />
        {locale === "hi" ? "खरीदार संदेश अनुवाद (वैकल्पिक AI)" : "Buyer message translator (optional Gemini)"}
      </p>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={locale === "hi" ? "अंग्रेज़ी या हिंदी संदेश यहां लिखें…" : "Paste a buyer or artisan note…"}
        className="min-h-[68px] bg-white"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="subtle" disabled={busy || !text.trim()} onClick={() => translate("hi")}>
          Translate to हिन्दी
        </Button>
        <Button type="button" size="sm" variant="subtle" disabled={busy || !text.trim()} onClick={() => translate("en")}>
          Translate to English
        </Button>
      </div>
      {output && <p className="text-sm text-ink bg-white border border-border-stone rounded-[6px] p-3">{output}</p>}
      {note && <p className="text-xs text-subdued">{note}</p>}
    </div>
  );
}
