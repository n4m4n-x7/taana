# Capacity-Aware Wholesale Allocation Engine

![Capacity Allocation Algorithm](./diagrams/07-capacity-allocation-algorithm.png)

## Implementation

Source: [`src/lib/capacity-engine.ts`](../src/lib/capacity-engine.ts)

The engine is a **100% deterministic TypeScript algorithm**. No LLM ever performs capacity arithmetic, unit pricing, or completion date estimation.

## Steps

1. **Eligibility Filtering:** Checks craft ID, optional district ID, material compatibility, quality tier rank (`Standard < Premium < Heirloom`), and `unitPricePaise <= maxUnitBudgetPaise`.
2. **Net Weekly Window Computation:** Walks ISO weeks (Monday–Sunday) between `startDate` and `requestedByDate - finishingBufferDays`, counting 6 working days per week (Mon–Sat). Computes `net = max(0, totalUnits - committedUnits)` and prorates partial weeks.
3. **Ranking:** Sorts eligible workshops deterministically by lowest unit price first, then highest available net capacity, then workshop name.
4. **Greedy Allocation & Subtotal:** Assigns up to each workshop's net window capacity until demand reaches zero or supply is exhausted.
5. **Shortfall & Earliest Feasible Date:** If `shortfallUnits > 0`, scans forward up to +180 calendar days to compute the earliest date when eligible aggregate net capacity meets the full request.
6. **Transactional Reservation & Restoration:** On workshop `ACCEPT`, `/api/wholesale/allocations/[id]/respond` runs an atomic conditional update (`WHERE committed_units + take <= total_units`) inside `db.transaction`. Order cancellation releases reservations and restores `committed_units`.
