"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function VerificationDecisionClient({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [notes, setNotes] = React.useState("Batch record and workshop notes checked.");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function decide(decision: "APPROVED" | "CHANGES_REQUESTED" | "REJECTED") {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/cooperative/verifications/${requestId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reviewerNotes: notes }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not record decision.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 pt-3 border-t border-border-stone/70">
      <Input
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Reviewer notes recorded permanently on passport timeline"
        aria-label="Verification reviewer notes"
      />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={() => decide("APPROVED")}>
          Approve upgrade
        </Button>
        <Button size="sm" variant="subtle" disabled={busy} onClick={() => decide("CHANGES_REQUESTED")}>
          Request evidence
        </Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => decide("REJECTED")}>
          Keep self-declared
        </Button>
      </div>
      {error && <p className="text-xs text-terracotta" role="alert">{error}</p>}
    </div>
  );
}
