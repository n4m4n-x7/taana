"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RevokePassportClient({ publicId }: { publicId: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);

  async function confirmRevoke(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/passports/${encodeURIComponent(publicId)}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error || "Revocation failed.");
        return;
      }
      setOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)} className="text-terracotta border-terracotta/40">
        Revoke passport
      </Button>
    );
  }

  return (
    <form onSubmit={confirmRevoke} className="flex flex-wrap items-center gap-2">
      <Input
        required
        minLength={5}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason for revoking identifier"
        className="h-9 flex-1 min-w-[200px]"
      />
      <Button type="submit" size="sm" variant="accent" disabled={busy}>
        {busy ? "Revoking…" : "Confirm revoke"}
      </Button>
      <Button type="button" size="sm" variant="subtle" onClick={() => setOpen(false)}>
        Cancel
      </Button>
      {err && <p className="w-full text-xs text-terracotta">{err}</p>}
    </form>
  );
}
