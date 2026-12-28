"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AllocationResponseClient({
  allocationId,
  defaultUnitPriceInr,
  locale,
}: {
  allocationId: string;
  defaultUnitPriceInr: number;
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const [showCounter, setShowCounter] = React.useState(false);
  const [counterPrice, setCounterPrice] = React.useState(defaultUnitPriceInr);
  const [notes, setNotes] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<string | null>(null);

  async function respond(decision: "ACCEPT" | "COUNTER" | "DECLINE") {
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const res = await fetch(`/api/wholesale/allocations/${allocationId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          counterOfferPriceInr: decision === "COUNTER" ? Number(counterPrice) : undefined,
          notes: notes || undefined,
        }),
      });
      const data = (await res.json()) as { status?: string; reservedUnits?: number; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not record response.");
        return;
      }
      setDone(
        decision === "ACCEPT"
          ? locale === "hi"
            ? `प्रस्ताव स्वीकार हुआ — ${data.reservedUnits ?? 0} पीस की क्षमता सुरक्षित कर दी गई।`
            : `Accepted — ${data.reservedUnits ?? 0} units reserved transactionally.`
          : `Status updated: ${data.status}.`
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3.5 pt-3">
      {done && (
        <p className="text-sm font-medium text-forest border-l-2 border-forest pl-3 py-1" role="status">
          {done}
        </p>
      )}
      {error && (
        <p className="text-sm text-terracotta border-l-2 border-terracotta pl-3 py-1" role="alert">
          {error}
        </p>
      )}
      {showCounter && (
        <div className="space-y-2.5 pt-2 pb-1 border-t border-border-stone">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              type="number"
              value={counterPrice}
              onChange={(e) => setCounterPrice(Number(e.target.value))}
              className="h-12 text-base tabular-nums"
              aria-label="Counteroffer unit price INR"
            />
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={locale === "hi" ? "छोटी टिप्पणी लिखें…" : "Short note…"}
              className="h-12 text-base"
            />
          </div>
          <Button size="touch" variant="accent" className="w-full sm:w-auto" disabled={busy} onClick={() => respond("COUNTER")}>
            {locale === "hi" ? "नई कीमत भेजें" : "Send counteroffer"}
          </Button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
        <Button size="touch" className="col-span-2 sm:w-auto" disabled={busy} onClick={() => respond("ACCEPT")}>
          {locale === "hi" ? "प्रस्ताव स्वीकार करें" : "Accept proposal"}
        </Button>
        <Button size="touch" variant="outline" disabled={busy} onClick={() => setShowCounter((v) => !v)}>
          {locale === "hi" ? "कीमत तय करें" : "Counteroffer"}
        </Button>
        <Button size="touch" variant="subtle" disabled={busy} onClick={() => respond("DECLINE")}>
          {locale === "hi" ? "अस्वीकार करें" : "Decline"}
        </Button>
      </div>
    </div>
  );
}
