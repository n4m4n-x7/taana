"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OrderActionClient({
  orderId,
  allowedNext,
}: {
  orderId: string;
  allowedNext: Array<{ status: string; label: string }>;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function triggerTransition(newStage: string) {
    setBusy(newStage);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStage,
          notes: `Order moved to ${newStage.replace(/_/g, " ").toLowerCase()} by user.`,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not update order.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2.5">
      <Button type="button" variant="subtle" size="sm" onClick={() => window.print()}>
        <Printer className="h-3.5 w-3.5" /> Print commercial invoice preview
      </Button>
      {allowedNext.map((n) => (
        <Button
          key={n.status}
          type="button"
          size="sm"
          variant={n.status === "CANCELLED" || n.status === "DISPUTED" ? "outline" : "default"}
          disabled={busy !== null}
          onClick={() => triggerTransition(n.status)}
        >
          {busy === n.status ? "Updating…" : n.label}
        </Button>
      ))}
      {error && <p className="w-full text-xs text-terracotta" role="alert">{error}</p>}
    </div>
  );
}
