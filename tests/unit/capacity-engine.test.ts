import { describe, expect, it } from "vitest";
import { computeWholesaleAllocation, type EligibleWorkshopInput } from "@/lib/capacity-engine";

function makeWorkshop(overrides: Partial<EligibleWorkshopInput>): EligibleWorkshopInput {
  return {
    workshopId: "ws-a",
    workshopName: "Workshop A",
    locationPublic: "Chowk, Lucknow",
    craftId: "craft-chikankari",
    districtId: "dist-lucknow",
    qualityTier: "Premium",
    supportedMaterials: ["Cotton"],
    unitPricePaise: 215000,
    finishingBufferDays: 2,
    weeklyCapacityFallback: 8,
    weeklySlots: [],
    ...overrides,
  };
}

describe("capacity-engine deterministic allocation", () => {
  it("fulfils exact capacity with zero shortfall", () => {
    const ws = makeWorkshop({
      weeklySlots: [{ weekStart: "2026-12-28", totalUnits: 8, committedUnits: 0 }],
    });
    const res = computeWholesaleAllocation(
      {
        quantity: 8,
        craftId: "craft-chikankari",
        districtId: "dist-lucknow",
        requiredMaterial: "Cotton",
        requiredQualityTier: "Premium",
        maxUnitBudgetPaise: 250000,
        startDate: "2026-12-28",
        requestedByDate: "2027-01-05",
      },
      [ws]
    );
    expect(res.feasible).toBe(true);
    expect(res.allocatedQuantity).toBe(8);
    expect(res.shortfallUnits).toBe(0);
    expect(res.merchandiseSubtotalPaise).toBe(8 * 215000);
  });

  it("handles excess demand across multiple workshops and reports shortfall & earliest feasible date", () => {
    const wsA = makeWorkshop({
      workshopId: "ws-a",
      workshopName: "Workshop A",
      unitPricePaise: 215000,
      weeklyCapacityFallback: 8,
      weeklySlots: [
        { weekStart: "2026-12-28", totalUnits: 8, committedUnits: 6 },
        { weekStart: "2027-01-04", totalUnits: 8, committedUnits: 6 },
      ],
    });
    const wsB = makeWorkshop({
      workshopId: "ws-b",
      workshopName: "Workshop B",
      unitPricePaise: 225000,
      weeklyCapacityFallback: 6,
      weeklySlots: [
        { weekStart: "2026-12-28", totalUnits: 6, committedUnits: 4 },
        { weekStart: "2027-01-04", totalUnits: 6, committedUnits: 4 },
      ],
    });
    const wsC = makeWorkshop({
      workshopId: "ws-c",
      workshopName: "Workshop C",
      unitPricePaise: 232000,
      weeklyCapacityFallback: 5,
      weeklySlots: [
        { weekStart: "2026-12-28", totalUnits: 5, committedUnits: 2 },
        { weekStart: "2027-01-04", totalUnits: 5, committedUnits: 2 },
      ],
    });

    const res = computeWholesaleAllocation(
      {
        quantity: 60,
        craftId: "craft-chikankari",
        districtId: "dist-lucknow",
        requiredMaterial: "Cotton",
        requiredQualityTier: "Premium",
        maxUnitBudgetPaise: 250000,
        startDate: "2026-12-28",
        requestedByDate: "2027-01-12", // only 2 full weeks -> 2+2+3 = 7/wk -> 14 units total
      },
      [wsA, wsB, wsC]
    );

    expect(res.feasible).toBe(false);
    expect(res.allocatedQuantity).toBe(14);
    expect(res.shortfallUnits).toBe(46);
    expect(res.earliestFeasibleDate).not.toBeNull();
    // Should still respect lowest-price-first ordering
    expect(res.allocations[0].workshopId).toBe("ws-a");
    expect(res.allocations[1].workshopId).toBe("ws-b");
    expect(res.allocations[2].workshopId).toBe("ws-c");
  });

  it("handles zero capacity workshops cleanly", () => {
    const fullWs = makeWorkshop({
      weeklySlots: [{ weekStart: "2026-12-28", totalUnits: 5, committedUnits: 5 }],
      weeklyCapacityFallback: 0,
    });
    const res = computeWholesaleAllocation(
      {
        quantity: 5,
        craftId: "craft-chikankari",
        districtId: "dist-lucknow",
        requiredMaterial: "Cotton",
        maxUnitBudgetPaise: 250000,
        startDate: "2026-12-28",
        requestedByDate: "2027-01-05",
      },
      [fullWs]
    );
    expect(res.feasible).toBe(false);
    expect(res.allocatedQuantity).toBe(0);
    expect(res.shortfallUnits).toBe(5);
    expect(res.excludedWorkshops[0]?.reason).toMatch(/Zero available/i);
  });

  it("respects existing reservations and computes partial fulfilment", () => {
    const ws = makeWorkshop({
      weeklySlots: [{ weekStart: "2026-12-28", totalUnits: 10, committedUnits: 7 }],
    });
    const res = computeWholesaleAllocation(
      {
        quantity: 6,
        craftId: "craft-chikankari",
        requiredMaterial: "Cotton",
        maxUnitBudgetPaise: 250000,
        startDate: "2026-12-28",
        requestedByDate: "2027-01-05",
      },
      [ws]
    );
    expect(res.allocatedQuantity).toBe(3);
    expect(res.shortfallUnits).toBe(3);
  });

  it("ranks different workshop prices deterministically and filters over-budget workshops", () => {
    const expensive = makeWorkshop({
      workshopId: "ws-exp",
      workshopName: "Expensive",
      unitPricePaise: 300000,
      weeklyCapacityFallback: 20,
    });
    const mid = makeWorkshop({
      workshopId: "ws-mid",
      workshopName: "Mid",
      unitPricePaise: 230000,
      weeklyCapacityFallback: 5,
    });
    const cheap = makeWorkshop({
      workshopId: "ws-cheap",
      workshopName: "Cheap",
      unitPricePaise: 200000,
      weeklyCapacityFallback: 5,
    });

    const res = computeWholesaleAllocation(
      {
        quantity: 8,
        craftId: "craft-chikankari",
        requiredMaterial: "Cotton",
        maxUnitBudgetPaise: 250000,
        startDate: "2026-12-28",
        requestedByDate: "2027-01-05",
      },
      [expensive, mid, cheap]
    );
    expect(res.feasible).toBe(true);
    expect(res.allocations.map((a) => a.workshopId)).toEqual(["ws-cheap", "ws-mid"]);
    expect(res.merchandiseSubtotalPaise).toBe(5 * 200000 + 3 * 230000);
    expect(res.excludedWorkshops.some((e) => e.workshopId === "ws-exp")).toBe(true);
  });

  it("detects deadline conflicts when finishing buffer eats the window", () => {
    const ws = makeWorkshop({ finishingBufferDays: 5, weeklyCapacityFallback: 10 });
    const res = computeWholesaleAllocation(
      {
        quantity: 4,
        craftId: "craft-chikankari",
        requiredMaterial: "Cotton",
        maxUnitBudgetPaise: 250000,
        startDate: "2026-12-28",
        requestedByDate: "2026-12-30", // only 2 days total < 5 day buffer
      },
      [ws]
    );
    expect(res.feasible).toBe(false);
    expect(res.allocatedQuantity).toBe(0);
    expect(res.earliestFeasibleDate).not.toBeNull();
  });

  it("excludes incompatible material and quality tiers", () => {
    const silkOnly = makeWorkshop({ workshopId: "ws-silk", supportedMaterials: ["Silk"] });
    const standardOnly = makeWorkshop({ workshopId: "ws-std", qualityTier: "Standard" });
    const match = makeWorkshop({ workshopId: "ws-match", supportedMaterials: ["Cotton"], qualityTier: "Heirloom" });
    const res = computeWholesaleAllocation(
      {
        quantity: 4,
        craftId: "craft-chikankari",
        requiredMaterial: "Cotton",
        requiredQualityTier: "Premium",
        maxUnitBudgetPaise: 250000,
        startDate: "2026-12-28",
        requestedByDate: "2027-01-12",
      },
      [silkOnly, standardOnly, match]
    );
    expect(res.allocations).toHaveLength(1);
    expect(res.allocations[0].workshopId).toBe("ws-match");
  });
});
