"use client";

import * as React from "react";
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
    <div className="pt-8 border-t border-border-stone space-y-4">
      <p className="text-xs text-subdued">
        {locale === "hi" ? "खरीदार संदेश अनुवाद (वैकल्पिक AI)" : "Buyer message translator (optional Gemini)"}
      </p>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={locale === "hi" ? "अंग्रेज़ी या हिंदी संदेश यहां लिखें…" : "Paste a buyer or artisan note…"}
        className="min-h-[76px]"
      />
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
        <Button type="button" size="touch" variant="outline" disabled={busy || !text.trim()} onClick={() => translate("hi")}>
          {locale === "hi" ? "हिंदी में अनुवाद" : "Translate to Hindi"}
        </Button>
        <Button type="button" size="touch" variant="subtle" disabled={busy || !text.trim()} onClick={() => translate("en")}>
          {locale === "hi" ? "अंग्रेज़ी में अनुवाद" : "Translate to English"}
        </Button>
      </div>
      {output && <p className="text-sm text-ink border-l-2 border-forest pl-4 py-1">{output}</p>}
      {note && <p className="text-xs text-subdued leading-relaxed">{note}</p>}
    </div>
  );
}
