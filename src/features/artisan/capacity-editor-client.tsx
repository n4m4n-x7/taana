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
      {msg && (
        <p className="text-sm text-forest border-l-2 border-forest pl-3 py-1" role="status">
          {msg}
        </p>
      )}
      {err && (
        <p className="text-sm text-terracotta border-l-2 border-terracotta pl-3 py-1" role="alert">
          {err}
        </p>
      )}
      <div className="divide-y divide-border-stone border-t border-b border-border-stone">
        {slots.map((s) => {
          const val = values[s.weekStart] ?? s.totalUnits;
          const free = Math.max(0, val - s.committedUnits);
          const pct = Math.min(100, Math.round((s.committedUnits / Math.max(1, val)) * 100));
          return (
            <div key={s.id} className="py-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-ink text-base">
                  {locale === "hi" ? "सप्ताह:" : "Week of"} {formatShortDate(s.weekStart, locale)}
                </p>
                <p className="text-xs text-subdued tabular-nums">
                  {locale === "hi"
                    ? `पहले से बुक: ${s.committedUnits} · उपलब्ध: ${free}`
                    : `Booked: ${s.committedUnits} · Open: ${free}`}
                </p>
              </div>
              <div
                className="h-2 w-full bg-brass-soft/45 flex overflow-hidden"
                role="img"
                aria-label={`${s.committedUnits} booked of ${val} pieces`}
              >
                <div className="h-full bg-forest transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center border border-border-stone rounded-[2px]">
                  <button
                    type="button"
                    aria-label={locale === "hi" ? "क्षमता घटाएं" : "Decrease capacity"}
                    onClick={() =>
                      setValues((p) => ({
                        ...p,
                        [s.weekStart]: Math.max(s.committedUnits, (p[s.weekStart] ?? s.totalUnits) - 1),
                      }))
                    }
                    className="h-11 w-11 flex items-center justify-center text-lg font-medium text-ink hover:bg-linen disabled:opacity-35 cursor-pointer"
                    disabled={val <= s.committedUnits}
                  >
                    −
                  </button>
                  <Input
                    type="number"
                    min={s.committedUnits}
                    max={200}
                    value={val}
                    onChange={(e) => setValues((p) => ({ ...p, [s.weekStart]: Number(e.target.value) }))}
                    className="h-11 w-14 border-0 text-center tabular-nums text-base font-medium focus-visible:outline-none"
                    aria-label={`Weekly capacity for ${s.weekStart}`}
                  />
                  <button
                    type="button"
                    aria-label={locale === "hi" ? "क्षमता बढ़ाएं" : "Increase capacity"}
                    onClick={() =>
                      setValues((p) => ({
                        ...p,
                        [s.weekStart]: Math.min(200, (p[s.weekStart] ?? s.totalUnits) + 1),
                      }))
                    }
                    className="h-11 w-11 flex items-center justify-center text-lg font-medium text-ink hover:bg-linen cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <Button
                  size="touch"
                  variant={val !== s.totalUnits ? "default" : "outline"}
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
