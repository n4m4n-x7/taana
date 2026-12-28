"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function SuspiciousReportForm({ publicId }: { publicId: string }) {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/passports/${encodeURIComponent(publicId)}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, reporterEmail: email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not submit report.");
        return;
      }
      setDone(data.message || "Suspicious scan report recorded.");
      setReason("");
      setEmail("");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-[8px] border border-forest/30 bg-[#E6F1ED] p-4 flex items-start gap-2.5 text-xs text-forest" role="status">
        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
        <span>{done}</span>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-terracotta hover:underline underline-offset-4 cursor-pointer"
      >
        <Flag className="h-3.5 w-3.5" />
        Report a suspicious or duplicated label
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[8px] border border-terracotta/30 bg-terracotta/5 p-4 space-y-3">
      <p className="text-xs font-medium text-terracotta inline-flex items-center gap-1.5">
        <AlertTriangle className="h-3.5 w-3.5" />
        Report suspicious scan for {publicId}
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="report-reason" className="text-xs">What looks unusual?</Label>
        <Textarea
          id="report-reason"
          required
          minLength={5}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Example: Printed tag appears photocopied or sold by an unlisted seller."
          className="min-h-[76px]"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="report-email" className="text-xs">Your email (optional follow-up)</Label>
        <Input
          id="report-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="optional@example.com"
        />
      </div>
      {error && <p className="text-xs text-terracotta" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="accent" size="sm" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit report"}
        </Button>
        <Button type="button" variant="subtle" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
