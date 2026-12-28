import { addDays, differenceInCalendarDays, format, isAfter, isBefore, parseISO, startOfISOWeek } from "date-fns";

/**
 * Pure deterministic capacity-aware wholesale allocation engine.
 * NO LLM arithmetic is ever permitted for quantities, pricing, or delivery dates.
 */

export interface WorkshopWeekSlot {
  weekStart: string; // ISO YYYY-MM-DD (Monday)
  totalUnits: number;
  committedUnits: number;
}

export interface EligibleWorkshopInput {
  workshopId: string;
  workshopName: string;
  locationPublic: string;
  craftId: string;
  districtId: string;
  qualityTier: "Standard" | "Premium" | "Heirloom" | string;
  supportedMaterials: string[];
  unitPricePaise: number;
  finishingBufferDays: number;
  weeklyCapacityFallback: number;
  weeklySlots: WorkshopWeekSlot[];
}

export interface AllocationRequestInput {
  quantity: number;
  craftId: string;
  districtId?: string;
  requiredMaterial: string;
  requiredQualityTier?: string;
  maxUnitBudgetPaise: number;
  startDate: string; // ISO YYYY-MM-DD
  requestedByDate: string; // ISO YYYY-MM-DD
  respectQualityTier?: boolean;
  respectBudget?: boolean;
}

export interface WeeklyReservationSlice {
  weekStart: string;
  units: number;
  availableBefore: number;
}

export interface ProposedWorkshopAllocation {
  workshopId: string;
  workshopName: string;
  locationPublic: string;
  availableCapacityInWindow: number;
  allocatedUnits: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  estimatedCompletionDate: string;
  windowStartDate: string;
  windowEndDate: string;
  weeklySlices: WeeklyReservationSlice[];
  finishingBufferDays: number;
}

export interface ExcludedWorkshopReason {
  workshopId: string;
  workshopName: string;
  reason: string;
}

export interface AllocationPlanResult {
  feasible: boolean;
  requestedQuantity: number;
  allocatedQuantity: number;
  shortfallUnits: number;
  merchandiseSubtotalPaise: number;
  averageUnitPricePaise: number;
  requestedByDate: string;
  earliestFeasibleDate: string | null;
  allocations: ProposedWorkshopAllocation[];
  excludedWorkshops: ExcludedWorkshopReason[];
  explanationDeterministic: string;
}

const QUALITY_RANK: Record<string, number> = {
  Standard: 1,
  Premium: 2,
  Heirloom: 3,
};

function toIsoDate(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

function getMondayIso(date: Date): string {
  return toIsoDate(startOfISOWeek(date));
}

function getSlotsInWindow(
  workshop: EligibleWorkshopInput,
  startDate: Date,
  lastProductionDay: Date
): Array<{ weekStart: string; weekEnd: Date; available: number }> {
  if (isAfter(startDate, lastProductionDay)) {
    return [];
  }

  const slotMap = new Map<string, WorkshopWeekSlot>();
  for (const s of workshop.weeklySlots) {
    slotMap.set(s.weekStart, s);
  }

  const results: Array<{ weekStart: string; weekEnd: Date; available: number }> = [];
  let cursorMonday = startOfISOWeek(startDate);

  while (!isAfter(cursorMonday, lastProductionDay)) {
    const mondayIso = toIsoDate(cursorMonday);
    const weekEnd = addDays(cursorMonday, 6);

    // Count eligible working days in this week within [startDate, lastProductionDay]
    // Workshops run 6 production days per week (Mon–Sat; Sunday rest)
    const effectiveStart = isBefore(startDate, cursorMonday) ? cursorMonday : startDate;
    const effectiveEnd = isAfter(weekEnd, lastProductionDay) ? lastProductionDay : weekEnd;

    let eligibleDays = 0;
    let day = effectiveStart;
    while (!isAfter(day, effectiveEnd)) {
      if (day.getDay() !== 0) {
        eligibleDays += 1;
      }
      day = addDays(day, 1);
    }

    if (eligibleDays > 0) {
      const slot = slotMap.get(mondayIso);
      const total = slot ? Math.max(0, slot.totalUnits) : Math.max(0, workshop.weeklyCapacityFallback);
      const committed = slot ? Math.max(0, slot.committedUnits) : 0;
      const netWeekly = Math.max(0, total - committed);

      // Prorate only when partial week has < 6 working days
      const prorated = eligibleDays >= 6 ? netWeekly : Math.floor((netWeekly * eligibleDays) / 6);
      if (prorated > 0) {
        results.push({ weekStart: mondayIso, weekEnd, available: prorated });
      }
    }

    cursorMonday = addDays(cursorMonday, 7);
  }

  return results;
}

export function computeWholesaleAllocation(
  request: AllocationRequestInput,
  workshops: EligibleWorkshopInput[]
): AllocationPlanResult {
  const startDate = parseISO(request.startDate);
  const requestedBy = parseISO(request.requestedByDate);
  const requiredMat = request.requiredMaterial.trim().toLowerCase();
  const requiredRank = request.requiredQualityTier
    ? (QUALITY_RANK[request.requiredQualityTier] ?? 1)
    : 1;
  const respectQuality = request.respectQualityTier !== false;
  const respectBudget = request.respectBudget !== false;

  if (request.quantity <= 0) {
    return {
      feasible: false,
      requestedQuantity: request.quantity,
      allocatedQuantity: 0,
      shortfallUnits: Math.max(0, request.quantity),
      merchandiseSubtotalPaise: 0,
      averageUnitPricePaise: 0,
      requestedByDate: request.requestedByDate,
      earliestFeasibleDate: null,
      allocations: [],
      excludedWorkshops: [],
      explanationDeterministic: "Requested quantity must be greater than zero.",
    };
  }

  const excludedWorkshops: ExcludedWorkshopReason[] = [];
  const eligible: Array<{
    workshop: EligibleWorkshopInput;
    slots: Array<{ weekStart: string; weekEnd: Date; available: number }>;
    totalAvailable: number;
    lastProductionDay: Date;
  }> = [];

  for (const w of workshops) {
    if (w.craftId !== request.craftId) {
      excludedWorkshops.push({
        workshopId: w.workshopId,
        workshopName: w.workshopName,
        reason: "Different craft specialization.",
      });
      continue;
    }
    if (request.districtId && w.districtId !== request.districtId) {
      excludedWorkshops.push({
        workshopId: w.workshopId,
        workshopName: w.workshopName,
        reason: "Outside requested ODOP district.",
      });
      continue;
    }
    const supportsMaterial = w.supportedMaterials.some((m) => m.trim().toLowerCase() === requiredMat);
    if (requiredMat && !supportsMaterial) {
      excludedWorkshops.push({
        workshopId: w.workshopId,
        workshopName: w.workshopName,
        reason: `Does not list ${request.requiredMaterial} among supported materials.`,
      });
      continue;
    }
    if (respectQuality && (QUALITY_RANK[w.qualityTier] ?? 1) < requiredRank) {
      excludedWorkshops.push({
        workshopId: w.workshopId,
        workshopName: w.workshopName,
        reason: `Quality tier ${w.qualityTier} is below requested ${request.requiredQualityTier}.`,
      });
      continue;
    }
    if (respectBudget && w.unitPricePaise > request.maxUnitBudgetPaise) {
      excludedWorkshops.push({
        workshopId: w.workshopId,
        workshopName: w.workshopName,
        reason: `Unit price exceeds maximum budget of ₹${Math.round(request.maxUnitBudgetPaise / 100)}.`,
      });
      continue;
    }

    const lastProductionDay = addDays(requestedBy, -Math.max(0, w.finishingBufferDays));
    const slots = getSlotsInWindow(w, startDate, lastProductionDay);
    const totalAvailable = slots.reduce((sum, s) => sum + s.available, 0);

    if (totalAvailable <= 0) {
      excludedWorkshops.push({
        workshopId: w.workshopId,
        workshopName: w.workshopName,
        reason: "Zero available net capacity within the requested window after existing commitments and finishing buffer.",
      });
      continue;
    }

    eligible.push({ workshop: w, slots, totalAvailable, lastProductionDay });
  }

  // Deterministic ranking: lowest unit price first, then highest available capacity, then workshop name
  eligible.sort((a, b) => {
    if (a.workshop.unitPricePaise !== b.workshop.unitPricePaise) {
      return a.workshop.unitPricePaise - b.workshop.unitPricePaise;
    }
    if (b.totalAvailable !== a.totalAvailable) {
      return b.totalAvailable - a.totalAvailable;
    }
    return a.workshop.workshopName.localeCompare(b.workshop.workshopName);
  });

  let remaining = request.quantity;
  const allocations: ProposedWorkshopAllocation[] = [];

  for (const item of eligible) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, item.totalAvailable);
    if (take <= 0) continue;

    let leftForWorkshop = take;
    const weeklySlices: WeeklyReservationSlice[] = [];
    let lastSliceEnd = startDate;

    for (const slot of item.slots) {
      if (leftForWorkshop <= 0) break;
      const unitsHere = Math.min(leftForWorkshop, slot.available);
      if (unitsHere > 0) {
        weeklySlices.push({
          weekStart: slot.weekStart,
          units: unitsHere,
          availableBefore: slot.available,
        });
        leftForWorkshop -= unitsHere;
        lastSliceEnd = isBefore(slot.weekEnd, item.lastProductionDay)
          ? slot.weekEnd
          : item.lastProductionDay;
      }
    }

    const estFinish = addDays(lastSliceEnd, Math.max(0, item.workshop.finishingBufferDays));
    const cappedFinish = isAfter(estFinish, requestedBy) ? requestedBy : estFinish;

    allocations.push({
      workshopId: item.workshop.workshopId,
      workshopName: item.workshop.workshopName,
      locationPublic: item.workshop.locationPublic,
      availableCapacityInWindow: item.totalAvailable,
      allocatedUnits: take,
      unitPricePaise: item.workshop.unitPricePaise,
      lineTotalPaise: take * item.workshop.unitPricePaise,
      estimatedCompletionDate: toIsoDate(cappedFinish),
      windowStartDate: request.startDate,
      windowEndDate: toIsoDate(cappedFinish),
      weeklySlices,
      finishingBufferDays: item.workshop.finishingBufferDays,
    });

    remaining -= take;
  }

  const allocatedQuantity = request.quantity - remaining;
  const shortfallUnits = Math.max(0, remaining);
  const merchandiseSubtotalPaise = allocations.reduce((s, a) => s + a.lineTotalPaise, 0);
  const averageUnitPricePaise =
    allocatedQuantity > 0 ? Math.round(merchandiseSubtotalPaise / allocatedQuantity) : 0;

  // If shortfall exists, deterministically search up to +180 days to compute earliest feasible date
  let earliestFeasibleDate: string | null = null;
  if (shortfallUnits === 0 && allocations.length > 0) {
    earliestFeasibleDate = allocations
      .map((a) => a.estimatedCompletionDate)
      .sort()
      .at(-1) ?? request.requestedByDate;
  } else {
    const eligibleIds = workshops.filter((w) => {
      if (w.craftId !== request.craftId) return false;
      if (request.districtId && w.districtId !== request.districtId) return false;
      const supportsMat = !requiredMat || w.supportedMaterials.some((m) => m.trim().toLowerCase() === requiredMat);
      if (!supportsMat) return false;
      if (respectQuality && (QUALITY_RANK[w.qualityTier] ?? 1) < requiredRank) return false;
      if (respectBudget && w.unitPricePaise > request.maxUnitBudgetPaise) return false;
      return true;
    });

    const maxSearchDays = 180;
    for (let offset = Math.max(1, differenceInCalendarDays(requestedBy, startDate) + 1); offset <= maxSearchDays; offset++) {
      const candidateEnd = addDays(startDate, offset);
      let cap = 0;
      for (const w of eligibleIds) {
        const lastProd = addDays(candidateEnd, -Math.max(0, w.finishingBufferDays));
        cap += getSlotsInWindow(w, startDate, lastProd).reduce((sum, s) => sum + s.available, 0);
      }
      if (cap >= request.quantity) {
        earliestFeasibleDate = toIsoDate(candidateEnd);
        break;
      }
    }
  }

  const feasible = shortfallUnits === 0;
  let explanationDeterministic = "";
  if (feasible) {
    explanationDeterministic = `Fulfilled all ${request.quantity} units across ${allocations.length} eligible workshop${
      allocations.length === 1 ? "" : "s"
    } within the window ending ${request.requestedByDate}, ranked by lowest unit price first while respecting existing commitments and finishing buffers.`;
  } else if (allocatedQuantity > 0) {
    explanationDeterministic = `Capacity shortfall of ${shortfallUnits} units within the requested deadline (${request.requestedByDate}). Eligible workshops can supply ${allocatedQuantity} of ${request.quantity} units now.${
      earliestFeasibleDate
        ? ` Earliest feasible full-order date is ${earliestFeasibleDate}.`
        : " No feasible full-order date found within 180 days."
    }`;
  } else {
    explanationDeterministic = `No net capacity available from eligible workshops within the requested window ending ${request.requestedByDate}.${
      earliestFeasibleDate ? ` Earliest feasible date is ${earliestFeasibleDate}.` : ""
    }`;
  }

  return {
    feasible,
    requestedQuantity: request.quantity,
    allocatedQuantity,
    shortfallUnits,
    merchandiseSubtotalPaise,
    averageUnitPricePaise,
    requestedByDate: request.requestedByDate,
    earliestFeasibleDate,
    allocations,
    excludedWorkshops,
    explanationDeterministic,
  };
}

export function getWeekStartFromDate(dateIso: string): string {
  return getMondayIso(parseISO(dateIso));
}
