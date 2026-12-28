"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Layers, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatInrExact } from "@/lib/money";
import { formatShortDate } from "@/lib/utils";
import type { AllocationPlanResult } from "@/lib/capacity-engine";

interface OpenRequest {
  id: string;
  requestCode: string;
  title: string;
  buyerOrganisation: string;
  destinationCity: string;
  destinationCountry: string;
  quantity: number;
  requiredMaterial: string;
  requiredQualityTier: string;
  maxUnitBudgetPaise: number;
  requestedByDate: string;
  status: string;
  shortfallUnits: number;
  earliestFeasibleDate: string | null;
}

export function AllocationDeskClient({ requests }: { requests: OpenRequest[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = React.useState(requests[0]?.id ?? "");
  const [plan, setPlan] = React.useState<AllocationPlanResult | null>(null);
  const [overrides, setOverrides] = React.useState<Record<string, number>>({});
  const [busy, setBusy] = React.useState(false);
  const [aiExplanation, setAiExplanation] = React.useState<string | null>(null);
  const [aiNote, setAiNote] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const activeReq = requests.find((r) => r.id === selectedId) ?? requests[0];

  async function runPreview(reqId: string) {
    setBusy(true);
    setError(null);
    setFeedback(null);
    setAiExplanation(null);
    try {
      const res = await fetch(`/api/wholesale/requests/${reqId}/allocate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persist: false }),
      });
      const data = (await res.json()) as { plan?: AllocationPlanResult; error?: string };
      if (!res.ok || !data.plan) {
        setError(data.error || "Allocation engine failed.");
        return;
      }
      setPlan(data.plan);
      const map: Record<string, number> = {};
      for (const a of data.plan.allocations) {
        map[a.workshopId] = a.allocatedUnits;
      }
      setOverrides(map);
    } finally {
      setBusy(false);
    }
  }

  async function publishProposals() {
    if (!activeReq || !plan) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const overrideList = Object.entries(overrides).map(([workshopId, units]) => ({
        workshopId,
        units: Math.max(0, Math.round(units)),
      }));
      const res = await fetch(`/api/wholesale/requests/${activeReq.id}/allocate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persist: true, overrides: overrideList }),
      });
      const data = (await res.json()) as { plan?: AllocationPlanResult; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not publish allocation proposals.");
        return;
      }
      if (data.plan) setPlan(data.plan);
      setFeedback(
        "Allocation proposals saved and dispatched to individual workshop acceptance queues. Capacity is reserved transactionally only after each workshop accepts."
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function explainWithGemini(lang: "en" | "hi") {
    if (!plan) return;
    setAiNote(null);
    const res = await fetch("/api/ai/allocation-explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetLanguage: lang,
        summaryJson: JSON.stringify({
          feasible: plan.feasible,
          requestedQuantity: plan.requestedQuantity,
          allocatedQuantity: plan.allocatedQuantity,
          shortfallUnits: plan.shortfallUnits,
          earliestFeasibleDate: plan.earliestFeasibleDate,
          allocations: plan.allocations.map((a) => ({
            workshop: a.workshopName,
            units: a.allocatedUnits,
            unitPriceInr: a.unitPricePaise / 100,
            estimatedCompletion: a.estimatedCompletionDate,
          })),
        }),
      }),
    });
    const json = (await res.json()) as { status: string; reason?: string; data?: { explanation: string } };
    if (json.status === "ok" && json.data) {
      setAiExplanation(json.data.explanation);
    } else {
      setAiNote(json.reason || "Gemini explanation unavailable; deterministic explanation shown above.");
    }
  }

  if (!activeReq) {
    return <p className="text-sm text-subdued">No wholesale requests found.</p>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      {/* Left: Hairline Request Queue */}
      <div className="lg:col-span-4 space-y-2">
        <div className="py-2 text-xs text-subdued border-b border-border-stone">
          Wholesale requests ({requests.length})
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-x-6 lg:gap-x-0 divide-y divide-border-stone border-b border-border-stone">
          {requests.map((r) => {
            const isActive = r.id === activeReq.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedId(r.id);
                  setPlan(null);
                  setFeedback(null);
                  setAiExplanation(null);
                }}
                className={`w-full text-left py-3.5 pl-3 pr-2 transition-colors cursor-pointer border-l-2 ${
                  isActive ? "border-l-forest bg-linen/55" : "border-l-transparent hover:bg-linen/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-forest">{r.requestCode}</span>
                  <span className="text-subdued truncate">{r.status.replace(/_/g, " ")}</span>
                </div>
                <p className="text-sm font-medium text-ink mt-1 leading-snug line-clamp-2">{r.title}</p>
                <p className="text-xs text-subdued mt-1 tabular-nums">
                  {r.quantity} pcs · {r.destinationCity} · ≤ {formatInrExact(r.maxUnitBudgetPaise)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Open Ledger Desk */}
      <div className="lg:col-span-8 space-y-10">
        <div className="pb-6 border-b border-ink/25 space-y-6">
          <div className="flex flex-col sm:flex-row sm:flex-nowrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs text-forest">{activeReq.requestCode}</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-ink mt-1 leading-tight">{activeReq.title}</h2>
              <p className="text-xs text-subdued mt-1.5">
                {activeReq.buyerOrganisation} · {activeReq.destinationCity}, {activeReq.destinationCountry}
              </p>
            </div>
            <Button type="button" className="shrink-0" onClick={() => runPreview(activeReq.id)} disabled={busy}>
              <Layers className="h-4 w-4" strokeWidth={1.5} />
              {busy ? "Computing…" : "Run capacity engine"}
            </Button>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 border-t border-border-stone text-xs">
            <div>
              <dt className="text-subdued">Requested qty</dt>
              <dd className="text-lg text-ink tabular-nums mt-1">{activeReq.quantity} pcs</dd>
            </div>
            <div>
              <dt className="text-subdued">Material / Tier</dt>
              <dd className="text-sm text-ink mt-1.5">{activeReq.requiredMaterial} · {activeReq.requiredQualityTier}</dd>
            </div>
            <div>
              <dt className="text-subdued">Max budget / unit</dt>
              <dd className="text-sm text-ink tabular-nums mt-1.5">{formatInrExact(activeReq.maxUnitBudgetPaise)}</dd>
            </div>
            <div>
              <dt className="text-subdued">Deadline</dt>
              <dd className="text-sm text-ink mt-1.5">{formatShortDate(activeReq.requestedByDate)}</dd>
            </div>
          </dl>
        </div>

        {error && <p className="text-xs text-terracotta border-l-2 border-terracotta pl-3 py-1" role="alert">{error}</p>}
        {feedback && (
          <p className="text-xs text-forest border-l-2 border-forest pl-3 py-1 flex items-start gap-2" role="status">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.5} />
            <span>{feedback}</span>
          </p>
        )}

        {plan && (
          <div className="space-y-8">
            <div className="pb-5 border-b border-border-stone space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {plan.feasible ? (
                    <CheckCircle2 className="h-4 w-4 text-forest shrink-0" strokeWidth={1.6} />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-[#7A4E16] shrink-0" strokeWidth={1.6} />
                  )}
                  <h3 className="font-serif text-3xl text-ink">
                    {plan.feasible ? "Feasible multi-workshop allocation" : `Shortfall of ${plan.shortfallUnits} units`}
                  </h3>
                </div>
                <span className="text-xs tabular-nums text-ink">
                  {plan.allocatedQuantity} / {plan.requestedQuantity} pcs · {formatInrExact(plan.merchandiseSubtotalPaise)} merchandise
                </span>
              </div>
              <p className="text-xs text-charcoal/80 leading-relaxed max-w-2xl">{plan.explanationDeterministic}</p>
              {!plan.feasible && plan.earliestFeasibleDate && (
                <p className="text-xs font-medium text-[#7A4E16] pt-1">
                  Earliest feasible full-order date: {formatShortDate(plan.earliestFeasibleDate)}
                </p>
              )}
            </div>

            {plan.allocations.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-border-stone text-left text-xs text-subdued">
                    <tr>
                      <th className="py-3 pr-4 font-normal">Workshop</th>
                      <th className="py-3 px-3 font-normal text-right">Available</th>
                      <th className="py-3 px-3 font-normal text-right">Proposed share</th>
                      <th className="py-3 px-3 font-normal text-right">Unit price</th>
                      <th className="py-3 pl-4 font-normal text-right">Est. complete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-stone">
                    {plan.allocations.map((a) => (
                      <tr key={a.workshopId}>
                        <td className="py-4 pr-4">
                          <span className="text-ink font-medium block">{a.workshopName}</span>
                          <span className="text-xs text-subdued">{a.locationPublic}</span>
                        </td>
                        <td className="py-4 px-3 text-right tabular-nums text-subdued">
                          {a.availableCapacityInWindow} pcs
                        </td>
                        <td className="py-4 px-3 text-right">
                          <Input
                            type="number"
                            min={0}
                            max={a.availableCapacityInWindow}
                            aria-label={`Allocated units for ${a.workshopName}`}
                            value={overrides[a.workshopId] ?? a.allocatedUnits}
                            onChange={(e) =>
                              setOverrides((prev) => ({
                                ...prev,
                                [a.workshopId]: Math.min(a.availableCapacityInWindow, Math.max(0, Number(e.target.value))),
                              }))
                            }
                            className="h-9 w-16 ml-auto text-right tabular-nums"
                          />
                        </td>
                        <td className="py-4 px-3 text-right tabular-nums">{formatInrExact(a.unitPricePaise)}</td>
                        <td className="py-4 pl-4 text-right text-xs text-subdued">{formatShortDate(a.estimatedCompletionDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Operational Schedule Load Gauges */}
            {plan.allocations.length > 0 && (
              <div className="pt-5 border-t border-border-stone space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="font-medium text-ink">Production load utilization</p>
                  <div className="flex items-center gap-4 text-[11px] text-subdued">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 bg-forest" aria-hidden="true" />
                      Proposed share
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 bg-border-stone" aria-hidden="true" />
                      Remaining headroom
                    </span>
                  </div>
                </div>
                <div className="space-y-3.5">
                  {plan.allocations.map((a) => {
                    const units = overrides[a.workshopId] ?? a.allocatedUnits;
                    const pct = Math.min(100, Math.round((units / Math.max(1, a.availableCapacityInWindow)) * 100));
                    const barColor = pct >= 95 ? "bg-forest" : pct >= 60 ? "bg-[#2C5C4E]" : "bg-brass";
                    return (
                      <div key={a.workshopId} className="space-y-1.5 text-xs">
                        <div className="flex justify-between gap-4">
                          <span className="text-ink font-medium truncate">{a.workshopName}</span>
                          <span className="tabular-nums text-subdued shrink-0">
                            <span className="text-ink font-medium">{units}</span> / {a.availableCapacityInWindow} pcs ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-linen-deep/70 overflow-hidden flex">
                          <div className={`h-full ${barColor} transition-all duration-300`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {plan.excludedWorkshops.length > 0 && (
              <details className="border-t border-border-stone pt-4 text-xs">
                <summary className="cursor-pointer text-subdued hover:text-ink">
                  Why {plan.excludedWorkshops.length} other workshops were excluded
                </summary>
                <ul className="mt-3 space-y-1.5 text-subdued list-disc pl-5">
                  {plan.excludedWorkshops.slice(0, 8).map((ex) => (
                    <li key={ex.workshopId}>
                      <strong className="text-charcoal font-medium">{ex.workshopName}:</strong> {ex.reason}
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <div className="pt-5 border-t border-border-stone flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-5">
                <button
                  type="button"
                  onClick={() => explainWithGemini("en")}
                  className="text-xs text-subdued hover:text-ink border-b border-border-stone hover:border-ink pb-0.5 cursor-pointer transition-colors"
                >
                  Explain in English (AI)
                </button>
                <button
                  type="button"
                  onClick={() => explainWithGemini("hi")}
                  className="text-xs text-subdued hover:text-ink border-b border-border-stone hover:border-ink pb-0.5 cursor-pointer transition-colors"
                >
                  हिंदी में समझाएं (AI)
                </button>
              </div>
              <Button type="button" variant="accent" size="lg" disabled={busy || plan.allocations.length === 0} onClick={publishProposals}>
                Send proposals to workshops
              </Button>
            </div>
            {(aiExplanation || aiNote) && (
              <div className="text-xs border-l-2 border-brass pl-4 py-1">
                {aiExplanation && <p className="text-charcoal leading-relaxed">{aiExplanation}</p>}
                {aiNote && <p className="text-subdued">{aiNote}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
