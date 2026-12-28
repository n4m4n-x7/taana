"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatShortDate } from "@/lib/utils";

interface SlotRow {
  id: string;
  weekStart: string;
  totalUnits: number;
  committedUnits: number;
  bufferDays: number;
}

export function CapacityEditorClient({
  workshopId,
  slots,
  locale,
}: {
  workshopId: string;
  slots: SlotRow[];
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const [values, setValues] = React.useState<Record<string, number>>(
    Object.fromEntries(slots.map((s) => [s.weekStart, s.totalUnits]))
  );
  const [savingWeek, setSavingWeek] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  async function saveWeek(weekStart: string, committedUnits: number) {
    const nextCap = values[weekStart] ?? 0;
    if (nextCap < committedUnits) {
      setErr(`Committed units (${committedUnits}) cannot exceed total capacity.`);
      return;
    }
    setSavingWeek(weekStart);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/artisan/capacity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workshopId, weekStart, totalUnits: Number(nextCap) }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error || "Update failed.");
        return;
      }
      setMsg(locale === "hi" ? "क्षमता अपडेट की गई।" : `Updated week starting ${weekStart}.`);
      router.refresh();
    } finally {
      setSavingWeek(null);
    }
  }

  return (
    <div className="space-y-4">
      {msg && <p className="text-xs text-forest bg-[#E6F1ED] border border-forest/25 p-3 rounded-[6px]" role="status">{msg}</p>}
      {err && <p className="text-xs text-terracotta bg-terracotta/10 border border-terracotta/25 p-3 rounded-[6px]" role="alert">{err}</p>}
      <div className="rounded-[10px] border border-border-stone bg-white divide-y divide-border-stone">
        {slots.map((s) => {
          const val = values[s.weekStart] ?? s.totalUnits;
          const free = Math.max(0, val - s.committedUnits);
          return (
            <div key={s.id} className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-medium text-ink">
                  {locale === "hi" ? "सप्ताह:" : "Week of"} {formatShortDate(s.weekStart, locale)}
                </p>
                <p className="text-xs text-subdued tabular-nums">
                  {locale === "hi"
                    ? `पहले से बुक: ${s.committedUnits} · उपलब्ध: ${free}`
                    : `Committed: ${s.committedUnits} · Open: ${free}`}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Input
                  type="number"
                  min={s.committedUnits}
                  max={200}
                  value={val}
                  onChange={(e) => setValues((p) => ({ ...p, [s.weekStart]: Number(e.target.value) }))}
                  className="h-12 w-24 text-right tabular-nums text-base"
                  aria-label={`Weekly capacity for ${s.weekStart}`}
                />
                <Button
                  size="touch"
                  variant="subtle"
                  disabled={savingWeek === s.weekStart}
                  onClick={() => saveWeek(s.weekStart, s.committedUnits)}
                >
                  {savingWeek === s.weekStart ? "…" : locale === "hi" ? "सहेजें" : "Save"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
