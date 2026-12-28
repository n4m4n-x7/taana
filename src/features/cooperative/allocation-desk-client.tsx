"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Layers, Sparkles, AlertTriangle, CheckCircle2 } from "lucide-react";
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Request Queue */}
      <div className="lg:col-span-4 rounded-[10px] border border-border-stone bg-white divide-y divide-border-stone">
        <div className="p-4 bg-linen/50 text-xs font-medium text-subdued">
          Wholesale requests ({requests.length})
        </div>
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
              className={`w-full text-left p-4 transition-colors cursor-pointer ${
                isActive ? "bg-forest/5 border-l-2 border-l-forest" : "hover:bg-linen/40"
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono font-semibold text-forest">{r.requestCode}</span>
                <span className="text-subdued">{r.status.replace(/_/g, " ")}</span>
              </div>
              <p className="text-sm font-medium text-ink mt-1 leading-snug">{r.title}</p>
              <p className="text-xs text-subdued mt-1 tabular-nums">
                {r.quantity} pcs · {r.destinationCity} · ≤ {formatInrExact(r.maxUnitBudgetPaise)}
              </p>
            </button>
          );
        })}
      </div>

      {/* Right: Engine Desk */}
      <div className="lg:col-span-8 space-y-6">
        <div className="rounded-[10px] border border-border-stone bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold text-forest">{activeReq.requestCode}</p>
              <h2 className="font-serif text-3xl text-ink mt-0.5">{activeReq.title}</h2>
              <p className="text-xs text-subdued mt-1">
                {activeReq.buyerOrganisation} · {activeReq.destinationCity}, {activeReq.destinationCountry}
              </p>
            </div>
            <Button type="button" onClick={() => runPreview(activeReq.id)} disabled={busy}>
              <Layers className="h-4 w-4" />
              {busy ? "Computing…" : "Run capacity engine"}
            </Button>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-border-stone pt-4 text-xs">
            <div>
              <dt className="text-subdued">Requested qty</dt>
              <dd className="text-lg font-medium text-ink tabular-nums">{activeReq.quantity} pcs</dd>
            </div>
            <div>
              <dt className="text-subdued">Material / Tier</dt>
              <dd className="text-sm font-medium text-ink mt-1">{activeReq.requiredMaterial} · {activeReq.requiredQualityTier}</dd>
            </div>
            <div>
              <dt className="text-subdued">Max budget / unit</dt>
              <dd className="text-sm font-medium text-ink tabular-nums mt-1">{formatInrExact(activeReq.maxUnitBudgetPaise)}</dd>
            </div>
            <div>
              <dt className="text-subdued">Deadline</dt>
              <dd className="text-sm font-medium text-ink mt-1">{formatShortDate(activeReq.requestedByDate)}</dd>
            </div>
          </dl>
        </div>

        {error && <p className="text-xs text-terracotta border border-terracotta/30 bg-terracotta/10 p-3 rounded-[6px]" role="alert">{error}</p>}
        {feedback && (
          <p className="text-xs text-forest border border-forest/25 bg-[#E6F1ED] p-4 rounded-[8px] flex items-start gap-2" role="status">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </p>
        )}

        {plan && (
          <div className="rounded-[10px] border border-border-stone bg-white overflow-hidden space-y-0">
            <div className={`p-5 border-b border-border-stone ${plan.feasible ? "bg-[#E6F1ED]" : "bg-[#FAF2E3]"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {plan.feasible ? (
                    <CheckCircle2 className="h-5 w-5 text-forest" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-[#7A4E16]" />
                  )}
                  <h3 className="font-serif text-2xl text-ink">
                    {plan.feasible ? "Feasible multi-workshop allocation" : `Shortfall of ${plan.shortfallUnits} units`}
                  </h3>
                </div>
                <span className="text-xs font-medium tabular-nums text-ink">
                  {plan.allocatedQuantity} / {plan.requestedQuantity} pcs · {formatInrExact(plan.merchandiseSubtotalPaise)} merchandise
                </span>
              </div>
              <p className="text-xs text-charcoal/85 mt-2 leading-relaxed">{plan.explanationDeterministic}</p>
              {!plan.feasible && plan.earliestFeasibleDate && (
                <p className="text-xs font-medium text-[#7A4E16] mt-1">
                  Earliest feasible full-order date: {formatShortDate(plan.earliestFeasibleDate)}
                </p>
              )}
            </div>

            {plan.allocations.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-linen/60 text-left text-xs text-subdued border-b border-border-stone">
                    <tr>
                      <th className="py-3 px-5 font-medium">Workshop</th>
                      <th className="py-3 px-3 font-medium text-right">Available</th>
                      <th className="py-3 px-3 font-medium text-right">Proposed Share</th>
                      <th className="py-3 px-3 font-medium text-right">Unit Price</th>
                      <th className="py-3 px-5 font-medium">Est. Complete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-stone/70">
                    {plan.allocations.map((a) => (
                      <tr key={a.workshopId}>
                        <td className="py-3.5 px-5">
                          <span className="font-medium text-ink block">{a.workshopName}</span>
                          <span className="text-xs text-subdued">{a.locationPublic}</span>
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums text-subdued">
                          {a.availableCapacityInWindow} pcs
                        </td>
                        <td className="py-3.5 px-3 text-right">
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
                            className="h-9 w-20 ml-auto text-right tabular-nums"
                          />
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums">{formatInrExact(a.unitPricePaise)}</td>
                        <td className="py-3.5 px-5 text-xs">{formatShortDate(a.estimatedCompletionDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Visual Weekly Schedule Bars */}
            {plan.allocations.length > 0 && (
              <div className="p-5 border-t border-border-stone bg-ivory/60 space-y-3">
                <p className="text-xs font-medium text-ink">Production load visualization</p>
                <div className="space-y-2.5">
                  {plan.allocations.map((a) => {
                    const pct = Math.min(100, Math.round(((overrides[a.workshopId] ?? a.allocatedUnits) / Math.max(1, a.availableCapacityInWindow)) * 100));
                    return (
                      <div key={a.workshopId} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-charcoal">{a.workshopName}</span>
                          <span className="tabular-nums text-subdued">
                            {overrides[a.workshopId] ?? a.allocatedUnits} / {a.availableCapacityInWindow} free ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-border-stone overflow-hidden">
                          <div className="h-full bg-forest rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Excluded workshops */}
            {plan.excludedWorkshops.length > 0 && (
              <details className="border-t border-border-stone px-5 py-3 text-xs">
                <summary className="cursor-pointer text-subdued hover:text-ink">
                  Why {plan.excludedWorkshops.length} other workshops were excluded
                </summary>
                <ul className="mt-2 space-y-1 text-subdued list-disc pl-5">
                  {plan.excludedWorkshops.slice(0, 8).map((ex) => (
                    <li key={ex.workshopId}>
                      <strong className="text-charcoal">{ex.workshopName}:</strong> {ex.reason}
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {/* Publish + Optional Gemini Explain */}
            <div className="p-5 border-t border-border-stone flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="subtle" size="sm" onClick={() => explainWithGemini("en")}>
                  <Sparkles className="h-3.5 w-3.5 text-brass" /> Explain in English (AI)
                </Button>
                <Button type="button" variant="subtle" size="sm" onClick={() => explainWithGemini("hi")}>
                  <Sparkles className="h-3.5 w-3.5 text-brass" /> हिंदी में समझाएं (AI)
                </Button>
              </div>
              <Button type="button" variant="accent" disabled={busy || plan.allocations.length === 0} onClick={publishProposals}>
                Send proposals to workshops
              </Button>
            </div>
            {(aiExplanation || aiNote) && (
              <div className="px-5 pb-5 text-xs">
                {aiExplanation && (
                  <p className="rounded-[6px] border border-brass/30 bg-linen/60 p-3 text-charcoal leading-relaxed">
                    {aiExplanation}
                  </p>
                )}
                {aiNote && <p className="text-subdued">{aiNote}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
