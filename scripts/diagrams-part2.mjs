import { PALETTE } from "./diagram-engine.mjs";

export const DIAGRAMS_PART_2 = [
  // =========================================================================
  // 06 — BUYER JOURNEY
  // =========================================================================
  {
    id: "06-buyer-journey",
    code: "06",
    title: "Buyer Journey — Retail & Wholesale Export",
    subtitle: "Discovery, provenance verification, shopping bag checkout (simulated ledger), or capacity-aware wholesale quote",
    width: 1640,
    height: 820,
    zones: [
      { x: 36, y: 112, w: 1568, h: 132, label: "Lane 1 — Domestic / International Buyer", variant: "zoneNeutral" },
      { x: 36, y: 264, w: 1568, h: 150, label: "Lane 2 — Discovery, Filters & Craft Passport", variant: "zoneSage" },
      { x: 36, y: 434, w: 1568, h: 150, label: "Lane 3 — Purchase Path (Retail Bag vs Wholesale Request)", variant: "zoneNeutral" },
      { x: 36, y: 604, w: 1568, h: 120, label: "Lane 4 — PostgreSQL Order, Invoice Preview & Tracking", variant: "zoneSage" },
    ],
    nodes: [
      // Lane 1
      { x: 64, y: 154, w: 196, h: 70, label: "Explore Homepage", sub: "EN / हिन्दी · /districts", variant: "primary", step: 1 },
      { x: 320, y: 154, w: 204, h: 70, label: "Filter Marketplace", sub: "District, craft, price, INR/GBP", variant: "neutral", step: 2 },
      { x: 584, y: 154, w: 204, h: 70, label: "Inspect Piece & Maker", sub: "/products/[slug] · MOQ", variant: "neutral", step: 3 },
      { x: 848, y: 154, w: 214, h: 70, label: "Check Craft Passport", sub: "Verify origin & trust badge", variant: "secondary", step: 4 },
      { x: 1122, y: 146, w: 190, h: 86, type: "diamond", label: ["Retail or", "Wholesale?"], variant: "accent" },
      { x: 1364, y: 154, w: 208, h: 70, label: "Track Order Timeline", sub: "/buyer/orders/[id]", variant: "primary", step: 8 },

      // Lane 2
      { x: 320, y: 310, w: 204, h: 76, label: "GET /api/products", sub: "URL-persisted query params", variant: "neutral" },
      { x: 584, y: 310, w: 204, h: 76, label: "Save / Wishlist", sub: "POST /api/wishlist", variant: "neutral" },
      { x: 848, y: 310, w: 214, h: 76, label: "/verify · /passport/[id]", sub: "SHA-256 chain check", variant: "secondary" },

      // Lane 3
      { x: 848, y: 476, w: 224, h: 80, label: "Shopping Bag & Checkout", sub: ["POST /api/cart → /api/checkout", "Stock check + export estimate"], variant: "primary", step: 5 },
      { x: 1122, y: 476, w: 224, h: 80, label: "Wholesale Brief Form", sub: ["Optional Gemini parser", "POST /api/wholesale/requests"], variant: "accent", step: 6 },
      { x: 1384, y: 476, w: 190, h: 80, label: "Co-op Capacity Split", sub: "See Diagrams 07 & 08", variant: "secondary" },

      // Lane 4
      { x: 848, y: 636, w: 224, h: 68, type: "db", label: "Retail Order Tx", sub: "orders · DEMO_LEDGER · DAP", variant: "primary", step: 7 },
      { x: 1122, y: 636, w: 224, h: 68, type: "db", label: "wholesale_requests", sub: "Status OPEN → ALLOCATED", variant: "secondary" },
      { x: 1384, y: 636, w: 190, h: 68, type: "db", label: "production_updates", sub: "60 ordered · live ledger", variant: "primary" },
    ],
    edges: [
      { pts: [[260, 189], [320, 189]], variant: "primary" },
      { pts: [[524, 189], [584, 189]], variant: "primary" },
      { pts: [[788, 189], [848, 189]], variant: "primary" },
      { pts: [[1062, 189], [1122, 189]], variant: "primary" },

      { pts: [[422, 224], [422, 310]], variant: "normal" },
      { pts: [[686, 224], [686, 310]], variant: "normal" },
      { pts: [[955, 224], [955, 310]], variant: "primary" },

      // Decision branches
      { pts: [[1217, 232], [1217, 260], [1082, 260], [1082, 516], [1072, 516]], variant: "primary", label: "Retail" },
      { pts: [[1217, 232], [1217, 476]], variant: "accent", label: "Wholesale" },
      { pts: [[1346, 516], [1384, 516]], variant: "accent" },

      { pts: [[960, 556], [960, 636]], variant: "primary" },
      { pts: [[1234, 556], [1234, 636]], variant: "normal" },
      { pts: [[1479, 556], [1479, 636]], variant: "primary" },
      { pts: [[1072, 670], [1106, 670], [1106, 712], [1586, 712], [1586, 189], [1572, 189]], variant: "primary" },
      { pts: [[1479, 476], [1479, 224]], variant: "primary", dashed: true },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Retail / order DB transaction" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Wholesale brief (multi-workshop)" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Provenance / capacity stage" },
    ],
    footerNote: "Checkout records payments in DEMO_LEDGER with status SIMULATED_CAPTURED. Currency FX & export shipping estimates are indicative only.",
    mermaid: `flowchart LR
  S1["1. Homepage / Districts"] --> S2["2. Filter Marketplace"]
  S2 --> S3["3. Product Detail"]
  S3 --> S4["4. Craft Passport Check"]
  S4 --> D{"Retail or Wholesale?"}
  D -- Retail --> Bag["5. Bag -> /api/checkout"]
  Bag --> Ord[("7. Order + DEMO_LEDGER + DAP")]
  D -- Wholesale --> Whl["6. Wholesale Brief (/wholesale)"]
  Whl --> Coop["Cooperative Capacity Split"]
  Coop --> Prog[("production_updates")]
  Ord & Prog --> Track["8. /buyer/orders/[id]"]`,
  },

  // =========================================================================
  // 07 — CAPACITY ALLOCATION ALGORITHM
  // =========================================================================
  {
    id: "07-capacity-allocation-algorithm",
    code: "07",
    title: "Deterministic Capacity Allocation Algorithm",
    subtitle: "Exact zero-LLM arithmetic implemented in src/lib/capacity-engine.ts (tested across 7 unit cases)",
    width: 1640,
    height: 980,
    zones: [
      { x: 36, y: 108, w: 1568, h: 256, label: "Stage A — Eligibility Filtering & Excluded Reasons", variant: "zoneNeutral" },
      { x: 36, y: 386, w: 1568, h: 242, label: "Stage B — Net Capacity Window & Deterministic Ranking", variant: "zoneSage" },
      { x: 36, y: 650, w: 1568, h: 230, label: "Stage C — Greedy Allocation, Shortfall Horizon & Output", variant: "zoneNeutral" },
    ],
    nodes: [
      // Stage A
      { x: 64, y: 156, w: 196, h: 78, label: "Request Input", sub: ["qty, craftId, districtId?", "material, tier, budget", "startDate, requestedByDate"], variant: "primary", step: 1 },
      { x: 300, y: 156, w: 230, h: 78, label: "Hard Filter Loop", sub: ["1. craftId match", "2. districtId match (if set)", "3. supportedMaterials match"], variant: "neutral", step: 2 },
      { x: 572, y: 156, w: 230, h: 78, label: "Quality & Budget Check", sub: ["QUALITY_RANK >= required", "unitPricePaise <= maxBudget", "(toggleable flags supported)"], variant: "neutral", step: 3 },
      { x: 844, y: 156, w: 266, h: 78, label: "Compute Last Production Day", sub: ["lastProdDay = requestedByDate", "minus finishingBufferDays"], variant: "secondary", step: 4 },
      { x: 1154, y: 156, w: 250, h: 78, label: "Record Exclusions", sub: ["excludedWorkshops[] stores", "explicit human reason"], variant: "accent" },
      { x: 1434, y: 156, w: 142, h: 78, label: "qty <= 0?", sub: "Returns invalid\nempty plan", variant: "accent" },
      { x: 64, y: 266, w: 870, h: 70, type: "note", boldFirst: true, label: ["Zero LLM Arithmetic Guarantee", "All quantities, prorated capacities, paise subtotals, shortfalls & earliestFeasibleDate are computed", "deterministically in TypeScript. Gemini /api/ai/allocation-explain only summarizes final JSON."], variant: "primary" },

      // Stage B
      { x: 64, y: 444, w: 300, h: 118, label: "Iterate ISO Weeks (Mon–Sun)", sub: ["Cursor from startOfISOWeek(start)", "to lastProductionDay.", "Workshops operate 6 days/wk", "(Mon–Sat; Sunday excluded)."], variant: "neutral", step: 5 },
      { x: 408, y: 444, w: 310, h: 118, label: "Net Weekly Capacity & Proration", sub: ["total = slot.total ?? fallback", "net = max(0, total - committed)", "eligibleDays >= 6 ? net :", "floor(net * eligibleDays / 6)"], variant: "secondary", step: 6 },
      { x: 762, y: 444, w: 260, h: 118, type: "diamond", label: ["totalAvailable", "> 0 in window?"], variant: "accent" },
      { x: 1068, y: 444, w: 268, h: 118, label: "Deterministic Sort", sub: ["1. unitPricePaise ASC", "2. totalAvailable DESC", "3. workshopName ASC"], variant: "primary", step: 7 },
      { x: 1378, y: 444, w: 198, h: 118, label: "Exclude Zero Cap", sub: ["Append reason to", "excludedWorkshops[]"], variant: "accent" },

      // Stage C
      { x: 64, y: 706, w: 320, h: 116, label: "Fill Weekly Slices (Greedy)", sub: ["While remaining > 0 across sorted", "workshops & ascending week slots:", "take = min(remaining, slot.avail)", "Compute lineTotalPaise & estDate"], variant: "secondary", step: 8 },
      { x: 430, y: 704, w: 224, h: 120, type: "diamond", label: ["remaining", "== 0?"], variant: "accent" },
      { x: 704, y: 700, w: 292, h: 66, label: "Feasible Plan (feasible: true)", sub: "Subtotal, avg unit price, weeklySlices[]", variant: "primary", step: 9 },
      { x: 704, y: 780, w: 292, h: 72, label: "Shortfall + Horizon Search", sub: ["shortfallUnits = remaining", "Scan forward day-by-day for earliestFeasibleDate"], variant: "accent", step: 10 },
      { x: 1046, y: 706, w: 244, h: 116, label: "Co-op Manual Override", sub: ["Optional per-workshop unit", "adjustments before persisting", "PENDING_ACCEPTANCE rows"], variant: "neutral", step: 11 },
      { x: 1334, y: 706, w: 242, h: 116, label: "Optional AI Narrative", sub: ["/api/ai/allocation-explain", "Strictly read-only; copies", "numbers verbatim (EN / HI)"], variant: "accent" },
    ],
    edges: [
      { pts: [[260, 195], [300, 195]], variant: "primary" },
      { pts: [[530, 195], [572, 195]], variant: "primary" },
      { pts: [[802, 195], [844, 195]], variant: "primary" },
      { pts: [[415, 234], [415, 248], [1279, 248], [1279, 234]], variant: "accent", dashed: true, label: "Fail" },
      { pts: [[687, 234], [687, 248]], variant: "accent", dashed: true, noArrow: true },

      // Stage A -> Stage B
      { pts: [[977, 234], [977, 368], [214, 368], [214, 444]], variant: "primary" },
      { pts: [[364, 503], [408, 503]], variant: "primary" },
      { pts: [[718, 503], [762, 503]], variant: "primary" },
      { pts: [[1022, 503], [1068, 503]], variant: "primary", label: "Yes" },
      { pts: [[892, 562], [892, 594], [1477, 594], [1477, 562]], variant: "accent", label: "No" },

      // Stage B -> Stage C
      { pts: [[1202, 562], [1202, 640], [224, 640], [224, 706]], variant: "primary" },
      { pts: [[384, 764], [430, 764]], variant: "primary" },
      { pts: [[654, 744], [680, 744], [680, 733], [704, 733]], variant: "primary", label: "Yes" },
      { pts: [[654, 784], [680, 784], [680, 816], [704, 816]], variant: "accent", label: "No" },
      { pts: [[996, 733], [1046, 733]], variant: "primary" },
      { pts: [[996, 816], [1022, 816], [1022, 780], [1046, 780]], variant: "accent", dashed: true },
      { pts: [[1290, 764], [1334, 764]], variant: "accent", dashed: true },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Authoritative step / feasible plan" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Pure deterministic calculation" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Decision / shortfall / read-only AI" },
    ],
    footerNote: "Verified against src/lib/capacity-engine.ts and tests/unit/capacity-engine.test.ts (7 unit tests + 1 real PGlite concurrency test).",
    mermaid: `flowchart TB
  In["1. Wholesale Request Input"] --> Filt["2. Filter craft, district, material"]
  Filt --> QB["3. Filter quality tier & max budget"]
  QB --> Buf["4. lastProdDay = deadline - buffer"]
  Buf --> Wk["5. Iterate ISO weeks (Mon-Sat only)"]
  Wk --> Net["6. net = max(0, total - committed); prorate <6d"]
  Net --> HasCap{"totalAvailable > 0?"}
  HasCap -- No --> Excl["Append excludedWorkshops reason"]
  HasCap -- Yes --> Sort["7. Sort price ASC, avail DESC, name ASC"]
  Sort --> Fill["8. Greedy weekly slice allocation"]
  Fill --> Rem{"remaining == 0?"}
  Rem -- Yes --> Ok["9. Feasible plan + paise totals"]
  Rem -- No --> Short["10. Shortfall + earliestFeasibleDate"]
  Ok & Short --> Coop["11. Co-op manual override -> persist"]
  Coop -. read-only .-> AI["Optional Gemini explanation"]`,
  },

  // =========================================================================
  // 08 — DISTRIBUTED ORDER FULFILMENT SEQUENCE
  // =========================================================================
  {
    id: "08-distributed-order-fulfilment",
    code: "08",
    title: "Distributed Order Fulfilment & Capacity Locking",
    subtitle: "Preventing double-booking with conditional SQL updates and aggregating multi-workshop progress",
    width: 1640,
    height: 940,
    sequences: {
      topY: 118,
      bottomY: 816,
      actors: [
        { id: "coop", cx: 146, boxW: 166, label: "Cooperative", sub: "/cooperative/allocation", variant: "neutral" },
        { id: "allocApi", cx: 430, boxW: 196, label: "Allocate API", sub: ".../allocate · .../respond", variant: "primary" },
        { id: "art", cx: 742, boxW: 186, label: "Artisan Workshops", sub: "A, B, C, D (Hindi UI)", variant: "secondary" },
        { id: "db", cx: 1054, boxW: 190, label: "PostgreSQL (Tx)", sub: "capacity_reservations", variant: "accent" },
        { id: "buyer", cx: 1370, boxW: 184, label: "Buyer Order View", sub: "/buyer/orders/[id]", variant: "neutral" },
      ],
      frames: [
        { x: 326, y: 382, w: 840, h: 174, kind: "TX", label: "Atomic Reservation (db.transaction preventing double-booking)", variant: "accent" },
        { x: 326, y: 580, w: 840, h: 120, kind: "LOOP", label: "Per-workshop production updates & QA progress", variant: "primary", dashed: true },
      ],
      activations: [
        { actor: "allocApi", y1: 210, y2: 686 },
        { actor: "db", y1: 396, y2: 536 },
      ],
      messages: [
        { from: "coop", to: "allocApi", y: 216, step: 1, label: "POST .../allocate (persist:true, optional overrides)", variant: "primary" },
        { from: "allocApi", to: "db", y: 256, step: 2, label: "INSERT order_allocations (PENDING_ACCEPTANCE)" },
        { from: "allocApi", to: "art", y: 298, step: 3, label: "Proposal queued per workshop (no lock yet)", dashed: true },
        { from: "art", to: "allocApi", y: 344, step: 4, label: "POST .../respond (ACCEPT | COUNTER | DECLINE)", variant: "primary" },

        // TX block
        { from: "allocApi", to: "db", y: 422, step: 5, label: "UPDATE workshop_capacity SET committed = committed + take", variant: "accent" },
        { from: "db", to: "db", y: 438, label: "WHERE committed + take <= total_units" },
        { from: "db", to: "allocApi", y: 480, label: "0 rows → 409 CAPACITY_CONFLICT · 1 row → OK", dashed: true, variant: "accent" },
        { from: "allocApi", to: "db", y: 516, step: 6, label: "INSERT capacity_reservations (ACTIVE) + ACCEPTED + audit_logs", variant: "primary" },

        // Progress updates
        { from: "art", to: "allocApi", y: 634, step: 7, label: "POST /api/orders/[id]/transition (completedDelta, qaUnits)", variant: "primary" },
        { from: "allocApi", to: "db", y: 672, step: 8, label: "UPDATE order_allocations + INSERT production_updates" },

        // Buyer view & cancel
        { from: "buyer", to: "db", y: 736, step: 9, label: "getDistributedOrderProgress(): 60 ord · 42 done · 12 QA · 6 work", variant: "primary" },
        { from: "buyer", to: "allocApi", y: 780, step: 10, label: "If CANCELLED → RELEASE reservations & restore committed_units", variant: "accent", dashed: true },
      ],
    },
    legend: [
      { kind: "line", color: PALETTE.accent, label: "Atomic conditional lock / conflict guard" },
      { kind: "line", color: PALETTE.primary, label: "Fulfilment progression" },
      { kind: "line", color: PALETTE.connector, dashed: true, label: "Queued / cancellation release path" },
    ],
    footerNote: "Tested against real PGlite in tests/integration/capacity-concurrency.test.ts (concurrent accept rejects 2nd booking; cancel restores committedUnits).",
    mermaid: `sequenceDiagram
  participant Coop as Cooperative
  participant API as Allocate / Respond API
  participant Art as Artisans (A-D)
  participant DB as PostgreSQL (Tx)
  participant Buyer as Buyer (/buyer/orders/[id])

  Coop->>API: 1. POST .../allocate (persist:true)
  API->>DB: 2. INSERT order_allocations (PENDING_ACCEPTANCE)
  API-->>Art: 3. Show proposals (not locked yet)
  Art->>API: 4. POST .../respond (ACCEPT)
  rect rgb(251, 244, 241)
    API->>DB: 5. Atomic UPDATE committed + take WHERE <= total
    DB-->>API: 0 rows = 409 conflict / 1 row = OK
    API->>DB: 6. INSERT capacity_reservations (ACTIVE) + ACCEPTED
  end
  Art->>API: 7. POST /api/orders/[id]/transition
  API->>DB: 8. Update allocation counts + production_updates
  Buyer->>DB: 9. Read aggregated progress (60=42+12+6)
  Buyer-->>API: 10. On CANCELLED -> release reservations`,
  },

  // =========================================================================
  // 09 — PRODUCTION & PROVENANCE LIFECYCLE
  // =========================================================================
  {
    id: "09-production-lifecycle",
    code: "09",
    title: "Physical Production & Append-Only Provenance Lifecycle",
    subtitle: "8-stage Lucknow Chikankari chain linked via SHA-256 hashes and HMAC-SHA256 signatures in PostgreSQL",
    width: 1640,
    height: 760,
    zones: [
      { x: 36, y: 112, w: 1568, h: 256, label: "Physical Workshop Journey → Append-Only provenance_events Chain", variant: "zoneSage" },
      { x: 36, y: 394, w: 1568, h: 256, label: "Cryptographic Integrity Link & Non-Destructive Amendment Rules", variant: "zoneNeutral" },
    ],
    nodes: [
      // Row 1 (steps 1-4)
      { x: 64, y: 158, w: 342, h: 72, label: "Cotton Fabric Received", sub: "Batch cloth logged · Workshop clerk", variant: "neutral", step: 1 },
      { x: 454, y: 158, w: 342, h: 72, label: "Traditional Block Printing", sub: "Washable chhapayi floral layout", variant: "neutral", step: 2 },
      { x: 844, y: 158, w: 342, h: 72, label: "Hand Embroidery Completed", sub: "Bakhiya, tepchhi & jaali stitching", variant: "primary", step: 3 },
      { x: 1234, y: 158, w: 342, h: 72, label: "Washing & Finishing", sub: "Natural wash, starch & iron", variant: "neutral", step: 4 },

      // Row 2 (steps 5-8)
      { x: 64, y: 266, w: 342, h: 72, label: "Quality Inspection Completed", sub: "Stitch density & symmetry check", variant: "neutral", step: 5 },
      { x: 454, y: 266, w: 342, h: 72, label: "Workshop / Co-op Verification", sub: "Optional evidence digest linked", variant: "secondary", step: 6 },
      { x: 844, y: 266, w: 342, h: 72, label: "Product Packed + QR Tag", sub: "Printable SVG/PNG hangtag attached", variant: "secondary", step: 7 },
      { x: 1234, y: 266, w: 342, h: 72, label: "Product Dispatched", sub: "In-transit DAP / Domestic parcel", variant: "primary", step: 8 },

      // Hash chain illustration
      { x: 64, y: 446, w: 260, h: 92, label: "GENESIS_EVENT_HASH", sub: ["64 zeros ('0'.repeat(64))", "prev_event_hash for seq=1"], variant: "neutral" },
      { x: 374, y: 446, w: 360, h: 92, label: "Canonical JSON → SHA-256", sub: ["passportPublicId, seq, eventType,", "titleEn, notes, location, issuer,", "evidenceRef, supersedesId, ISO, prevHash"], variant: "secondary" },
      { x: 784, y: 446, w: 320, h: 92, label: "HMAC-SHA256 Signature", sub: ["key: PROVENANCE_HMAC_SECRET", "msg: eventHash (hex digest)", "verified via timingSafeEqual()"], variant: "primary" },
      { x: 1154, y: 446, w: 422, h: 92, label: "Correction / Revocation Append Rule", sub: ["Original rows NEVER deleted or overwritten.", "CORRECTION links supersedes_event_id;", "REVOKED appends new tail event & flips flag."], variant: "accent" },

      { x: 64, y: 562, w: 1512, h: 64, type: "note", boldFirst: true, label: ["Honest Provenance Disclosure (No False Blockchain Claim)", "This is a server-attested, tamper-evident hash chain persisted inside PostgreSQL — NOT a decentralized public blockchain or statutory GI certificate."], variant: "accent" },
    ],
    edges: [
      { pts: [[406, 194], [454, 194]], variant: "primary" },
      { pts: [[796, 194], [844, 194]], variant: "primary" },
      { pts: [[1186, 194], [1234, 194]], variant: "primary" },
      { pts: [[1405, 230], [1405, 248], [235, 248], [235, 266]], variant: "primary" },
      { pts: [[406, 302], [454, 302]], variant: "primary" },
      { pts: [[796, 302], [844, 302]], variant: "primary" },
      { pts: [[1186, 302], [1234, 302]], variant: "primary" },

      { pts: [[324, 492], [374, 492]], variant: "primary", label: "seq 1" },
      { pts: [[734, 492], [784, 492]], variant: "primary", label: "hash" },
      { pts: [[1104, 492], [1154, 492]], variant: "accent", label: "append" },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Core craft / signing milestone" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Verification / canonical hash" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Non-destructive append rule" },
    ],
    footerNote: "Example steps match seeded passport LKO-CHK-2026-0042 (src/db/seed-data.ts) and crypto helpers in src/lib/provenance.ts.",
    mermaid: `flowchart LR
  E1["1. Cotton Fabric Received"] --> E2["2. Block Printing"]
  E2 --> E3["3. Hand Embroidery"]
  E3 --> E4["4. Washing & Finishing"]
  E4 --> E5["5. Quality Inspection"]
  E5 --> E6["6. Workshop Verification"]
  E6 --> E7["7. Packed + QR Hangtag"]
  E7 --> E8["8. Dispatched"]
  E8 -. "Appends CORRECTION / REVOKED" .-> Rev["Never mutates prior events"]`,
  },

  // =========================================================================
  // 10 — ORDER STATE MACHINE (EXACT 12-STATE FSM)
  // =========================================================================
  {
    id: "10-order-state-machine",
    code: "10",
    title: "Order Lifecycle Finite State Machine (12 States)",
    subtitle: "Exact transitions & role guards enforced in src/lib/order-lifecycle.ts and POST /api/orders/[id]/transition",
    width: 1680,
    height: 920,
    zones: [
      { x: 36, y: 108, w: 1608, h: 176, label: "Phase 1 — Pre-Production Negotiation & Acceptance", variant: "zoneNeutral" },
      { x: 36, y: 310, w: 1608, h: 176, label: "Phase 2 — Fulfilment, QA & Logistics", variant: "zoneSage" },
      { x: 36, y: 512, w: 1608, h: 294, label: "Phase 3 — Exception, Dispute & Terminal States", variant: "zoneAccent" },
    ],
    nodes: [
      // Phase 1
      { x: 64, y: 164, w: 204, h: 72, label: "DRAFT", sub: "stepIndex 0 · initial", variant: "neutral" },
      { x: 366, y: 164, w: 214, h: 72, label: "REQUESTED", sub: "BUYER / checkout", variant: "neutral" },
      { x: 678, y: 164, w: 224, h: 72, label: "UNDER_REVIEW", sub: "COOP / REVIEWER", variant: "secondary" },
      { x: 1000, y: 164, w: 214, h: 72, label: "QUOTED", sub: "COOP / ADMIN", variant: "secondary" },
      { x: 1312, y: 164, w: 274, h: 72, label: "ACCEPTED", sub: "BUYER / COOP / ADMIN", variant: "primary" },

      // Phase 2
      { x: 64, y: 366, w: 244, h: 72, label: "IN_PRODUCTION", sub: "ARTISAN / COOP / ADMIN", variant: "secondary" },
      { x: 382, y: 366, w: 244, h: 72, label: "QUALITY_CHECK", sub: "ARTISAN / COOP / REV", variant: "secondary" },
      { x: 700, y: 366, w: 230, h: 72, label: "PACKED", sub: "ARTISAN / COOP / ADMIN", variant: "primary" },
      { x: 1004, y: 366, w: 256, h: 72, label: "DISPATCHED", sub: "Updates shipments IN_TRANSIT", variant: "primary" },
      { x: 1334, y: 366, w: 252, h: 72, label: "DELIVERED", sub: "BUYER / COOP / ADMIN", variant: "primary" },

      // Phase 3
      { x: 120, y: 574, w: 320, h: 92, label: "DISPUTED", sub: ["Allowed from ACCEPTED..DELIVERED", "Resolves → UNDER_REVIEW, QUALITY_CHECK,", "CANCELLED, or DELIVERED"], variant: "accent" },
      { x: 620, y: 574, w: 356, h: 92, label: "CANCELLED (Terminal)", sub: ["No outgoing transitions allowed.", "Releases ACTIVE capacity_reservations", "and decrements committed_units atomically."], variant: "accentSolid" },
      { x: 1060, y: 568, w: 526, h: 108, type: "note", boldFirst: true, label: ["Role Authorization Matrix (ROLE_CAN_MOVE_TO)", "BUYER: REQUESTED, ACCEPTED, DELIVERED, CANCELLED*, DISPUTED", "ARTISAN: IN_PRODUCTION, QUALITY_CHECK, PACKED, DISPATCHED", "COOPERATIVE: UNDER_REVIEW..DELIVERED, CANCELLED, DISPUTED", "REVIEWER: UNDER_REVIEW, QUALITY_CHECK, DISPUTED", "ADMIN: All 12 states · *Buyer cancel blocked after ACCEPTED"], variant: "primary" },
      { x: 120, y: 706, w: 1466, h: 66, type: "note", boldFirst: true, label: ["Audit & Timeline Side Effects", "Every accepted transition executes inside db.transaction(), appends a production_updates row (previousStage → newStage, notes), updates shipments on DISPATCHED/DELIVERED, and writes audit_logs."], variant: "accent" },
    ],
    edges: [
      { pts: [[268, 200], [366, 200]], variant: "primary" },
      { pts: [[580, 200], [678, 200]], variant: "primary" },
      { pts: [[902, 200], [1000, 200]], variant: "primary" },
      { pts: [[1214, 200], [1312, 200]], variant: "primary" },
      // shortcuts in Phase 1
      { pts: [[473, 164], [473, 144], [1107, 144], [1107, 164]], variant: "normal", label: "direct quote/accept" },
      { pts: [[1107, 236], [1107, 256], [790, 256], [790, 236]], variant: "normal", dashed: true, label: "revise" },

      // ACCEPTED -> IN_PRODUCTION
      { pts: [[1449, 236], [1449, 294], [186, 294], [186, 366]], variant: "primary" },

      // Phase 2
      { pts: [[308, 402], [382, 402]], variant: "primary" },
      { pts: [[626, 402], [700, 402]], variant: "primary" },
      { pts: [[930, 402], [1004, 402]], variant: "primary" },
      { pts: [[1260, 402], [1334, 402]], variant: "primary" },
      // QA rework loop
      { pts: [[504, 366], [504, 344], [186, 344], [186, 366]], variant: "accent", dashed: true, label: "rework" },

      // To CANCELLED / DISPUTED (routed cleanly through open gap at x=662)
      { pts: [[790, 236], [790, 256], [662, 256], [662, 574]], variant: "accent", dashed: true, label: "cancel", labelPos: [662, 498] },
      { pts: [[280, 438], [280, 574]], variant: "accent", dashed: true, label: "dispute" },
      { pts: [[440, 620], [620, 620]], variant: "accent", label: "resolve cancel" },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Forward commitment / fulfilment" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Negotiation / production stage" },
      { kind: "box", fill: PALETTE.accentSolid, stroke: PALETTE.accent, label: "Terminal state (restores capacity)" },
      { kind: "line", color: PALETTE.accent, dashed: true, label: "Exception / rework / cancel path" },
    ],
    footerNote: "Transitions not listed in ALLOWED_TRANSITIONS or ROLE_CAN_MOVE_TO return HTTP 409 INVALID_TRANSITION.",
    mermaid: `stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> REQUESTED
  DRAFT --> CANCELLED
  REQUESTED --> UNDER_REVIEW
  REQUESTED --> QUOTED
  REQUESTED --> ACCEPTED
  REQUESTED --> CANCELLED
  UNDER_REVIEW --> QUOTED
  UNDER_REVIEW --> ACCEPTED
  UNDER_REVIEW --> CANCELLED
  QUOTED --> ACCEPTED
  QUOTED --> UNDER_REVIEW
  QUOTED --> CANCELLED
  ACCEPTED --> IN_PRODUCTION
  ACCEPTED --> CANCELLED
  ACCEPTED --> DISPUTED
  IN_PRODUCTION --> QUALITY_CHECK
  IN_PRODUCTION --> CANCELLED
  IN_PRODUCTION --> DISPUTED
  QUALITY_CHECK --> IN_PRODUCTION
  QUALITY_CHECK --> PACKED
  QUALITY_CHECK --> DISPUTED
  PACKED --> DISPATCHED
  PACKED --> DISPUTED
  DISPATCHED --> DELIVERED
  DISPATCHED --> DISPUTED
  DELIVERED --> DISPUTED
  DISPUTED --> UNDER_REVIEW
  DISPUTED --> QUALITY_CHECK
  DISPUTED --> CANCELLED
  DISPUTED --> DELIVERED
  CANCELLED --> [*]`,
  },

  // =========================================================================
  // 11 — GEMINI AI INTEGRATION WORKFLOW
  // =========================================================================
  {
    id: "11-gemini-ai-integration",
    code: "11",
    title: "Gemini AI Integration & Guardrail Architecture",
    subtitle: "Server-only @google/genai wrapper with Zod validation, 15s timeout & zero arithmetic authority",
    width: 1640,
    height: 860,
    zones: [
      { x: 36, y: 110, w: 356, h: 636, label: "4 Server-Only API Routes", variant: "zoneNeutral" },
      { x: 422, y: 110, w: 500, h: 636, label: "src/lib/gemini.ts — Strict Guardrail Pipeline", variant: "zoneSage" },
      { x: 952, y: 110, w: 292, h: 310, label: "External LLM (Optional)", variant: "zoneAccent" },
      { x: 952, y: 446, w: 292, h: 300, label: "No-LLM Authority Boundary", variant: "zoneFuture", dashed: true },
      { x: 1274, y: 110, w: 330, h: 636, label: "Explicit API Responses & Fallbacks", variant: "zoneNeutral" },
    ],
    nodes: [
      // Routes
      { x: 58, y: 162, w: 312, h: 108, label: "POST /api/ai/listing-assistant", sub: ["Hindi/EN note → structured draft", "Never invents GI, purity, awards", "Lists missingInformation[]"], variant: "neutral", step: "A" },
      { x: 58, y: 298, w: 312, h: 108, label: "POST /api/ai/wholesale-interpret", sub: ["Free-text buyer brief → JSON", "Missing fields kept null", "Never promises dates or prices"], variant: "neutral", step: "B" },
      { x: 58, y: 434, w: 312, h: 108, label: "POST /api/ai/translate", sub: ["Buyer ↔ artisan EN / हिन्दी", "Preserves numbers, dates & qty", "verbatim"], variant: "neutral", step: "C" },
      { x: 58, y: 570, w: 312, h: 108, label: "POST /api/ai/allocation-explain", sub: ["Explains engine JSON in EN / HI", "Zero new arithmetic permitted", "Copies values verbatim"], variant: "secondary", step: "D" },

      // Guardrail pipeline
      { x: 454, y: 162, w: 436, h: 80, label: "getGeminiConfig() Env Gate", sub: ["Reads GEMINI_API_KEY + GEMINI_MODEL (server-only)", "No hardcoded model IDs · never NEXT_PUBLIC_"], variant: "primary", step: 1 },
      { x: 454, y: 274, w: 212, h: 90, type: "diamond", label: ["Both env vars", "configured?"], variant: "accent" },
      { x: 702, y: 274, w: 188, h: 90, label: "Return unavailable", sub: ["Explicit reason string", "No silent mock data"], variant: "accent" },
      { x: 454, y: 400, w: 436, h: 96, label: "callGeminiStructured()", sub: ["new GoogleGenAI({ apiKey }) · temperature 0.2", "responseMimeType: 'application/json'", "AbortController 15-second timeout"], variant: "secondary", step: 2 },
      { x: 454, y: 526, w: 436, h: 84, label: "extractJsonText() + Zod safeParse()", sub: ["Strips markdown code fences if present", "ListingDraft | Wholesale | Translation | Explanation"], variant: "primary", step: 3 },
      { x: 454, y: 640, w: 436, h: 74, label: "Human Review Before Any DB Write", sub: "Artisan approves draft · Buyer confirms brief fields", variant: "neutral", step: 4 },

      // External
      { x: 982, y: 192, w: 232, h: 112, label: "Google Gemini API", sub: ["@google/genai SDK", "HTTPS generateContent()", "Model set by GEMINI_MODEL"], variant: "accent" },
      { x: 982, y: 332, w: 232, h: 64, label: "Timeout / 429 / Bad JSON", sub: "Caught → explicit status:'error'", variant: "neutral" },

      // Excluded boundary
      { x: 982, y: 498, w: 232, h: 66, label: "NEVER computes capacity", variant: "future" },
      { x: 982, y: 578, w: 232, h: 66, label: "NEVER sets prices or dates", variant: "future" },
      { x: 982, y: 658, w: 232, h: 66, label: "NEVER issues passports", variant: "future" },

      // Responses
      { x: 1304, y: 178, w: 270, h: 112, label: "status: 'ok'", sub: ["{ data: T, model: GEMINI_MODEL }", "Pre-fills form for human edit", "Never writes directly to DB"], variant: "primary" },
      { x: 1304, y: 344, w: 270, h: 112, label: "status: 'unavailable'", sub: ["Missing key or model env var", "UI shows manual Hindi/EN", "workflow immediately"], variant: "accent" },
      { x: 1304, y: 510, w: 270, h: 112, label: "status: 'error'", sub: ["Timeout (15s), API failure,", "or Zod schema mismatch.", "Graceful manual fallback"], variant: "neutral" },
    ],
    edges: [
      { pts: [[370, 216], [454, 216]], variant: "normal" },
      { pts: [[370, 352], [412, 352], [412, 216], [454, 216]], variant: "normal" },
      { pts: [[370, 488], [412, 488], [412, 216]], variant: "normal" },
      { pts: [[370, 624], [412, 624], [412, 216]], variant: "normal" },

      { pts: [[560, 242], [560, 274]], variant: "primary" },
      { pts: [[666, 319], [702, 319]], variant: "accent", label: "No" },
      { pts: [[560, 364], [560, 400]], variant: "primary", label: "Yes" },

      { pts: [[890, 448], [932, 448], [932, 248], [982, 248]], variant: "accent", dashed: true, label: "HTTPS" },
      { pts: [[1098, 304], [1098, 332]], variant: "accent", dashed: true },
      { pts: [[982, 364], [938, 364], [938, 566], [1304, 566]], variant: "normal", dashed: true },

      { pts: [[672, 496], [672, 526]], variant: "primary" },
      { pts: [[672, 610], [672, 640]], variant: "primary" },
      { pts: [[890, 568], [918, 568], [918, 234], [1304, 234]], variant: "primary", label: "Valid Zod" },
      { pts: [[796, 364], [796, 384], [1304, 384]], variant: "accent", dashed: true },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Validated server path" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Optional / unconfigured gate" },
      { kind: "box", fill: PALETTE.futureFill, stroke: PALETTE.futureBorder, dashed: true, label: "Strictly forbidden AI authority" },
    ],
    footerNote: "All 4 schemas verified in src/lib/gemini.ts. Live Gemini API calls require GEMINI_API_KEY and GEMINI_MODEL on the server.",
    mermaid: `flowchart LR
  R["4 Server Routes (/api/ai/*)"] --> Gate{"GEMINI_API_KEY &\nGEMINI_MODEL set?"}
  Gate -- No --> Unav["status: unavailable\n(manual workflow)"]
  Gate -- Yes --> Call["@google/genai\ntemp=0.2 · 15s timeout"]
  Call --> Ext["Google Gemini API"]
  Ext --> Parse["extractJsonText() +\nZod safeParse()"]
  Parse -- Pass --> Ok["status: ok -> Human Review"]
  Parse -- Fail/Timeout --> Err["status: error\n(manual fallback)"]`,
  },

  // =========================================================================
  // 12 — DEPLOYMENT ARCHITECTURE
  // =========================================================================
  {
    id: "12-deployment-architecture",
    code: "12",
    title: "Deployment Architecture — Connected, Demo & Static Preview",
    subtitle: "Honest separation of production target (Vercel + Neon), local PGlite runtime & GitHub Pages showcase",
    width: 1680,
    height: 920,
    zones: [
      { x: 36, y: 108, w: 690, h: 420, label: "A. Connected Production Target (vercel.json · bom1)", variant: "zoneSage" },
      { x: 758, y: 108, w: 430, h: 420, label: "B. Local Explicit Demo Mode", variant: "zoneNeutral" },
      { x: 1220, y: 108, w: 424, h: 420, label: "C. Static Companion (GitHub Pages)", variant: "zoneNeutral" },
      { x: 36, y: 556, w: 1020, h: 240, label: "D. GitHub Actions CI/CD Pipelines (.github/workflows/)", variant: "zonePrimary" },
      { x: 1088, y: 556, w: 556, h: 240, label: "E. Future Production Additions", variant: "zoneFuture", dashed: true },
    ],
    nodes: [
      // Connected target
      { x: 64, y: 162, w: 280, h: 98, label: "Vercel Serverless (bom1)", sub: ["Next.js 16 Node.js runtime", "npm ci --legacy-peer-deps", "Env: TAANA_MODE=connected"], variant: "primary" },
      { x: 400, y: 162, w: 294, h: 98, type: "db", label: "Neon PostgreSQL", sub: ["DATABASE_URL (pooled TLS)", "DIRECT_DATABASE_URL (migrate)", "34 tables · pg Pool max 10"], variant: "primary" },
      { x: 64, y: 300, w: 280, h: 86, label: "Vercel Blob Storage", sub: ["Optional BLOB_READ_WRITE_TOKEN", "Public craft images ≤ 5 MB"], variant: "neutral" },
      { x: 400, y: 300, w: 294, h: 86, label: "Google Gemini API", sub: ["Optional server-only HTTPS", "GEMINI_API_KEY + GEMINI_MODEL"], variant: "accent" },
      { x: 64, y: 416, w: 630, h: 82, type: "note", boldFirst: true, label: ["Fail-Fast Production Guard", "Throws on startup if TAANA_MODE=connected lacks DATABASE_URL,", "AUTH_SECRET (min 16 chars), or PROVENANCE_HMAC_SECRET."], variant: "primary" },

      // Local demo
      { x: 786, y: 162, w: 374, h: 96, label: "Local Node.js Server", sub: ["npm run dev / npm run start", "DATABASE_URL unset → demo mode", "Persistent Demo Mode header banner"], variant: "secondary" },
      { x: 786, y: 292, w: 374, h: 98, type: "db", label: "Embedded PGlite", sub: ["./.taana-data/pgdata", "Auto-applies drizzle/0000_*.sql", "Seeds 8 districts & 24 products"], variant: "secondary" },
      { x: 786, y: 418, w: 374, h: 78, label: "Local Uploads Folder", sub: ["./public/uploads/ (demo only)", "Simulated DEMO_LEDGER checkout"], variant: "neutral" },

      // GitHub Pages
      { x: 1248, y: 162, w: 368, h: 96, label: "gh-pages-src/index.html", sub: ["build-pages.mjs → ./pages-dist/", "Static assets, QR SVGs, diagrams"], variant: "neutral" },
      { x: 1248, y: 292, w: 368, h: 98, label: "n4m4n-x7.github.io/taana/", sub: ["GitHub Pages (actions/deploy-pages)", "HTTPS enforced · static only"], variant: "primary" },
      { x: 1248, y: 418, w: 368, h: 78, type: "note", boldFirst: true, label: ["Scope Boundary", "NO SSR, API routes, DB, or auth run here."], variant: "accent" },

      // CI/CD
      { x: 64, y: 616, w: 460, h: 146, label: "ci.yml — TAANA CI (push / PR on main)", sub: ["1. Node 22 + npm ci --legacy-peer-deps", "2. eslint (npm run lint)", "3. tsc --noEmit (strict typecheck)", "4. vitest run (unit + PGlite tx test)", "5. next build (TAANA_MODE=demo)"], variant: "secondary", align: "left" },
      { x: 562, y: 616, w: 464, h: 146, label: "pages.yml — Deploy Showcase (push main)", sub: ["1. Node 22 + npm ci --legacy-peer-deps", "2. node scripts/build-pages.mjs", "3. actions/upload-pages-artifact@v3", "4. actions/deploy-pages@v4", "Env: github-pages · HTTPS enforced"], variant: "neutral", align: "left" },

      // Future
      { x: 1118, y: 616, w: 242, h: 66, label: "Custom Domain & WAF", sub: "DNS + rate limiting", variant: "future" },
      { x: 1378, y: 616, w: 240, h: 66, label: "Live Payment Webhooks", sub: "Stripe / Razorpay", variant: "future" },
      { x: 1118, y: 696, w: 242, h: 66, label: "Observability / APM", sub: "Error & latency tracing", variant: "future" },
      { x: 1378, y: 696, w: 240, h: 66, label: "S3 Object Storage", sub: "Signed upload URLs", variant: "future" },
    ],
    edges: [
      { pts: [[344, 211], [400, 211]], variant: "primary", label: "TLS" },
      { pts: [[204, 260], [204, 300]], variant: "normal" },
      { pts: [[344, 236], [372, 236], [372, 343], [400, 343]], variant: "accent", dashed: true },
      { pts: [[973, 258], [973, 292]], variant: "primary" },
      { pts: [[973, 390], [973, 418]], variant: "normal" },
      { pts: [[1432, 258], [1432, 292]], variant: "primary" },
      { pts: [[794, 616], [794, 540], [1432, 540], [1432, 390]], variant: "primary", dashed: true, label: "deploys pages-dist" },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Production / live deploy target" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Local demo / CI quality gate" },
      { kind: "box", fill: PALETTE.futureFill, stroke: PALETTE.futureBorder, dashed: true, label: "Not yet provisioned" },
    ],
    footerNote: "Verified against vercel.json (regions: ['bom1']), .github/workflows/ci.yml, .github/workflows/pages.yml, and src/db/index.ts.",
    mermaid: `flowchart TB
  subgraph Prod["A. Connected Target (Vercel bom1)"]
    V["Vercel Next.js 16 (Node)"] --> N[("Neon PostgreSQL (pooled TLS)")]
    V --> B["Vercel Blob (optional)"]
    V -. optional .-> G["Gemini API"]
  end
  subgraph Demo["B. Local Explicit Demo"]
    L["Node Server (TAANA_MODE=demo)"] --> P[("PGlite ./.taana-data/pgdata")]
    L --> U["./public/uploads/"]
  end
  subgraph Static["C. GitHub Pages"]
    S["gh-pages-src -> pages-dist"] --> GH["n4m4n-x7.github.io/taana/"]
  end
  subgraph CI["D. GitHub Actions"]
    C1["ci.yml: lint, tsc, vitest, build"]
    C2["pages.yml: build-pages + deploy"]
  end
  C2 -. deploys .-> GH`,
  },

  // =========================================================================
  // 13 — DATA PRIVACY & ACCESS CONTROL
  // =========================================================================
  {
    id: "13-data-privacy-access-control",
    code: "13",
    title: "Data Privacy, Trust Boundaries & Access Control",
    subtitle: "RBAC isolation, /demo non-ADMIN restriction, public vs private artisan fields & security headers",
    width: 1680,
    height: 920,
    zones: [
      { x: 36, y: 108, w: 320, h: 688, label: "1. Authentication & Session Layer", variant: "zoneNeutral" },
      { x: 386, y: 108, w: 616, h: 688, label: "2. Server-Side RBAC & Ownership Matrix", variant: "zoneSage" },
      { x: 1032, y: 108, w: 612, h: 374, label: "3. Public vs Private Data Segregation", variant: "zoneAccent" },
      { x: 1032, y: 506, w: 612, h: 290, label: "4. Integrity, Headers & Audit Controls", variant: "zoneNeutral" },
    ],
    nodes: [
      // Auth
      { x: 60, y: 160, w: 272, h: 86, label: "Credentials Login / Register", sub: ["bcryptjs password hash (cost 10)", "POST /api/auth/{login,register}"], variant: "neutral", step: 1 },
      { x: 60, y: 274, w: 272, h: 98, label: "/demo Isolated Role Switcher", sub: ["Maps ONLY to is_demo_account=true", "buyer, artisan, cooperative, reviewer", "STRICTLY EXCLUDES ADMIN"], variant: "accent", step: 2 },
      { x: 60, y: 400, w: 272, h: 98, label: "HS256 JWT Session Cookie", sub: ["jose SignJWT / jwtVerify (7d TTL)", "HttpOnly · SameSite=Lax · Secure*", "(*production HTTPS only)"], variant: "primary", step: 3 },
      { x: 60, y: 526, w: 272, h: 96, label: "getSessionUser() Resolution", sub: ["Reads users + workshop_members", "+ artisans.id on every protected", "SSR page & API route handler"], variant: "secondary", step: 4 },
      { x: 60, y: 650, w: 272, h: 118, type: "note", boldFirst: true, label: ["No Middleware File", "Authorization is enforced inside", "each API handler & Server", "Component via hasRole() and", "canManageWorkshop()."], variant: "primary" },

      // RBAC matrix rows
      { x: 414, y: 162, w: 560, h: 78, label: "PUBLIC (Unauthenticated)", sub: ["ALLOWED: Browse catalogue, districts, public passports, /verify, flag tag", "BLOCKED: All workspace APIs, orders, products CRUD, uploads, AI routes*"], variant: "neutral", align: "left" },
      { x: 414, y: 262, w: 560, h: 84, label: "BUYER", sub: ["ALLOWED: Cart, wishlist, simulated checkout, own orders & wholesale briefs", "BLOCKED: Other buyers' orders, cancel after ACCEPTED, workshop writes"], variant: "neutral", align: "left" },
      { x: 414, y: 368, w: 560, h: 92, label: "ARTISAN", sub: ["ALLOWED: Own workshop products, capacity, uploads, accept/counter allocations", "BLOCKED: Other workshops' products/orders (HTTP 403 — tested in E2E)"], variant: "secondary", align: "left" },
      { x: 414, y: 482, w: 560, h: 86, label: "COOPERATIVE", sub: ["ALLOWED: Allocation desk, multi-workshop visibility, review up to COOP_REVIEWED", "ALLOWED: Revoke passports, manage transitions across cooperative orders"], variant: "secondary", align: "left" },
      { x: 414, y: 590, w: 560, h: 86, label: "REVIEWER", sub: ["ALLOWED: Evidence review, INDEPENDENTLY_VERIFIED upgrades, revocations", "BLOCKED: Wholesale allocation publishing & artisan product edits"], variant: "accent", align: "left" },
      { x: 414, y: 698, w: 560, h: 72, label: "ADMIN (Excluded from /demo)", sub: ["Full platform governance & audit access; requires seeded/real credentials"], variant: "primary", align: "left" },

      // Public vs Private
      { x: 1060, y: 162, w: 266, h: 196, label: "EXPOSED on /passport & /verify", sub: ["• public_id (LKO-CHK-...)", "• Consented public maker name", "• Workshop name & public locality", "• District, craft, material, date", "• Append-only event titles & notes", "• Evidence caption + SHA-256", "• Trust state & revocation reason"], variant: "secondary", align: "left" },
      { x: 1350, y: 162, w: 266, h: 196, label: "STRIPPED (Never Public)", sub: ["• artisan.private_phone", "• artisan.private_address", "• profile.phone_private / street", "• KYC notes & identity docs", "• users.password_hash", "• Raw JWT / AUTH_SECRET", "• PROVENANCE_HMAC_SECRET"], variant: "accent", align: "left" },
      { x: 1060, y: 382, w: 556, h: 76, type: "note", boldFirst: true, label: ["Projection Enforcement (src/server/queries.ts)", "getPublicPassport() & getPublicArtisanBySlug() use explicit column", "allow-lists so private fields cannot leak into SSR props or QR JSON."], variant: "accent" },

      // Controls
      { x: 1060, y: 558, w: 556, h: 66, label: "HTTP Security Headers (next.config.ts)", sub: "X-Content-Type-Options: nosniff · X-Frame-Options: SAMEORIGIN · camera=(self)", variant: "neutral" },
      { x: 1060, y: 638, w: 556, h: 66, label: "Immutable Audit & Scan Logs", sub: "audit_logs (allocations, transitions, revocations) + qr_scan_events", variant: "secondary" },
      { x: 1060, y: 718, w: 556, h: 56, label: "Secret Hygiene — Server-Only Gemini & HMAC Keys", sub: "Zero secrets prefixed NEXT_PUBLIC_; prod connected mode rejects weak defaults", variant: "primary" },
    ],
    edges: [
      { pts: [[196, 246], [196, 400]], variant: "primary" },
      { pts: [[332, 323], [358, 323], [358, 449], [332, 449]], variant: "accent", label: "demo" },
      { pts: [[196, 498], [196, 526]], variant: "primary" },
      { pts: [[332, 574], [386, 574]], variant: "primary" },
      { pts: [[974, 200], [1060, 200]], variant: "primary", label: "allow-list" },
      { pts: [[974, 524], [1014, 524], [1014, 671], [1060, 671]], variant: "normal" },
      { pts: [[974, 632], [1014, 632], [1014, 671]], variant: "normal", noArrow: true },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Enforced auth / server secret guard" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Authorized / allow-listed public view" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Strict exclusion / non-public PII" },
    ],
    footerNote: "Cross-workshop RBAC verified in tests/e2e/taana.spec.ts (artisan PATCH /api/artisan/products/prod-noor returns HTTP 403).",
    mermaid: `flowchart LR
  subgraph Auth["1. Auth Layer"]
    L["Login / Register (bcryptjs)"] --> JWT["HS256 JWT Cookie (jose, HttpOnly)"]
    Demo["/demo Switcher (excludes ADMIN)"] --> JWT
    JWT --> Sess["getSessionUser() + workshopIds"]
  end
  subgraph RBAC["2. Role & Ownership Guards"]
    Pub["PUBLIC: catalogue, /verify"]
    Buy["BUYER: own orders & bag"]
    Art["ARTISAN: own workshop only"]
    Coop["COOP: allocation & COOP_REVIEWED"]
    Rev["REVIEWER: verify & revoke"]
    Adm["ADMIN: full (never via /demo)"]
  end
  subgraph Data["3. Data Segregation"]
    Allow["Public Allow-List (queries.ts)"]
    Strip["Stripped PII (phone, address, KYC, hashes)"]
    Audit["audit_logs + qr_scan_events"]
  end
  Sess --> RBAC
  Pub --> Allow
  RBAC --> Audit
  Allow -. excludes .-> Strip`,
  },
];
