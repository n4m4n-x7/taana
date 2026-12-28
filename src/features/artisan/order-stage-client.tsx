"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export function OrderStageClient({
  orderId,
  allocationId,
  allowedNext,
  locale,
}: {
  orderId: string;
  allocationId?: string;
  allowedNext: Array<{ status: string; label: string }>;
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const [delta, setDelta] = React.useState(2);
  const [notes, setNotes] = React.useState(
    locale === "hi" ? "कढ़ाई और फिनिशिंग अपडेट की गई।" : "Embroidery progress logged by workshop."
  );
  const [busy, setBusy] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  async function advance(newStage: string) {
    setBusy(newStage);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStage,
          allocationId,
          unitsCompletedDelta: Math.max(0, Number(delta)),
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error || "Update failed.");
        return;
      }
      setMsg(locale === "hi" ? "ऑर्डर स्थिति अपडेट हो गई।" : `Order moved to ${newStage}.`);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="rounded-[10px] border border-border-stone bg-white p-5 sm:p-6 space-y-4">
      <h2 className="font-serif text-2xl text-ink">
        {locale === "hi" ? "काम की स्थिति अपडेट करें" : "Record production progress"}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label htmlFor="prog-delta" className="text-xs">
            {locale === "hi" ? "तैयार पीस संख्या (+)" : "Completed pieces (+)"}
          </Label>
          <Input
            id="prog-delta"
            type="number"
            min={0}
            max={100}
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
            className="h-12 text-base tabular-nums"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="prog-notes" className="text-xs">
            {locale === "hi" ? "टिप्पणी" : "Stage note"}
          </Label>
          <Input
            id="prog-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="h-12 text-base"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {allowedNext.map((n) => (
          <Button key={n.status} size="touch" disabled={busy !== null} onClick={() => advance(n.status)}>
            {busy === n.status ? "…" : n.label}
          </Button>
        ))}
      </div>
      {msg && <p className="text-xs text-forest" role="status">{msg}</p>}
      {err && <p className="text-xs text-terracotta" role="alert">{err}</p>}
    </div>
  );
}
