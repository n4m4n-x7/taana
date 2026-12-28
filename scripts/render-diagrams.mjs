import fs from "fs";
import path from "path";
import { chromium } from "@playwright/test";

const OUT_DIR = path.join(process.cwd(), "docs", "diagrams");
fs.mkdirSync(OUT_DIR, { recursive: true });

const DIAGRAMS = [
  {
    id: "01-system-architecture",
    title: "High-Level System Architecture",
    explanation:
      "Shows how public buyers, Hindi/English artisans, cooperative managers, and reviewers interact with Next.js App Router pages and 33 server-side API routes backed by PostgreSQL (Neon or local embedded PGlite in demo mode) and optional Gemini AI.",
    code: `flowchart TB
  subgraph Clients["Users & Browsers"]
    B["Buyer (Domestic / Export)"]
    A["Artisan Mobile (Hindi / EN)"]
    C["Cooperative Manager"]
    R["Verification Reviewer"]
  end

  subgraph NextApp["Next.js 16 App Router (Node Runtime)"]
    UI["42 Server & Client Pages"]
    API["33 REST API Route Handlers"]
    Auth["JWT Cookie + bcrypt + RBAC"]
    Engine["Deterministic Capacity Engine"]
    Prov["SHA-256 + HMAC Integrity"]
    QR["QR Code Generator (SVG / PNG)"]
  end

  subgraph Storage["Data & Optional External Services"]
    DB[("PostgreSQL (Neon Connected / PGlite Demo)")]
    Obj["Object Storage (Local Demo / Vercel Blob)"]
    AI["Google Gemini (@google/genai · Optional)"]
  end

  B --> UI
  A --> UI
  C --> UI
  R --> UI
  UI --> API
  API --> Auth
  API --> Engine
  API --> Prov
  API --> QR
  API --> DB
  API --> Obj
  API -. "Optional (Server-Only)" .-> AI`,
  },
  {
    id: "02-database-erd",
    title: "Database Entity Relationship Diagram",
    explanation:
      "Core normalized PostgreSQL schema managed with Drizzle ORM (34 total tables including accounts, sessions, audit logs, notifications, wishlists, and payments).",
    code: `erDiagram
  DISTRICTS ||--o{ CRAFTS : "specializes in"
  DISTRICTS ||--o{ WORKSHOPS : "hosts"
  WORKSHOPS ||--o{ ARTISANS : "includes"
  WORKSHOPS ||--o{ WORKSHOP_CAPACITY : "schedules"
  WORKSHOPS ||--o{ PRODUCTS : "crafts"
  PRODUCTS ||--o{ PRODUCT_INSTANCES : "serializes"
  PRODUCT_INSTANCES ||--|| CRAFT_PASSPORTS : "identifies"
  CRAFT_PASSPORTS ||--o{ PROVENANCE_EVENTS : "appends"
  CRAFT_PASSPORTS ||--o{ VERIFICATION_REQUESTS : "reviews"
  USERS ||--o{ WHOLESALE_REQUESTS : "submits"
  WHOLESALE_REQUESTS ||--o{ ORDER_ALLOCATIONS : "splits into"
  WORKSHOPS ||--o{ ORDER_ALLOCATIONS : "assigned"
  ORDER_ALLOCATIONS ||--o{ CAPACITY_RESERVATIONS : "reserves"
  USERS ||--o{ ORDERS : "places"
  ORDERS ||--o{ ORDER_ITEMS : "contains"
  ORDERS ||--o{ ORDER_ALLOCATIONS : "tracks"`,
  },
  {
    id: "03-passport-verification-sequence",
    title: "Product Passport Verification Sequence",
    explanation:
      "Traces QR scanning or manual ID lookup through the server API, ensuring private maker details are never exposed and trust states remain distinct from a raw database match.",
    code: `sequenceDiagram
  actor Buyer
  participant Scanner as /verify (jsQR or Manual)
  participant API as GET /api/verify
  participant DB as PostgreSQL
  participant Crypto as HMAC Hash-Chain Check

  Buyer->>Scanner: Scan QR tag or enter ID
  Scanner->>API: Query code & method
  API->>DB: Lookup craft_passports (public fields only)
  alt Unknown identifier
    DB-->>API: Not found
    API->>DB: Log qr_scan_events (UNKNOWN)
    API-->>Scanner: Return UNKNOWN + report option
  else Found record
    DB-->>API: Passport + append-only provenance_events
    API->>Crypto: Recompute SHA-256 chain & HMAC-SHA256
    Crypto-->>API: intact true/false
    API->>DB: Log qr_scan_events (trust outcome)
    API-->>Scanner: Return status (Self-declared / Reviewed / Verified / Revoked)
  end`,
  },
  {
    id: "04-artisan-onboarding-workflow",
    title: "Artisan Onboarding & Listing Workflow",
    explanation:
      "How a Lucknow artisan uses the mobile Hindi interface to register, set weekly capacity, optionally draft listings via Gemini, approve fields manually, and issue a self-declared Craft Passport.",
    code: `flowchart LR
  Start["Artisan Opens /demo or /register"] --> Lang["Hindi / English Interface"]
  Lang --> Cap["Set Weekly Capacity (/artisan/capacity)"]
  Cap --> Input["Enter Short Hindi Note & Upload Photo"]
  Input --> CheckAI{"Gemini Configured?"}
  CheckAI -- Yes --> Draft["Structured Draft via @google/genai"]
  CheckAI -- No --> Manual["Manual Hindi/EN Form Fallback"]
  Draft --> Review["Artisan Reviews & Edits Price / Stock"]
  Manual --> Review
  Review --> Save["Save Product & Self-Declared Passport"]
  Save --> QR["Download Printable QR Hangtag"]`,
  },
  {
    id: "05-buyer-purchasing-journey",
    title: "Buyer Purchasing Journey",
    explanation:
      "End-to-end domestic and international retail flow from district discovery through Craft Passport inspection, persistent shopping bag, simulated checkout, and invoice preview.",
    code: `flowchart LR
  Home["Editorial Homepage (/)"] --> Market["Filterable Marketplace (/marketplace)"]
  Market --> Detail["Product Detail (/products/slug)"]
  Detail --> Pass["Inspect Craft Passport"]
  Detail --> Branch{"Order Size"}
  Branch -- Retail --> Bag["Persistent Bag (/buyer/saved)"]
  Bag --> Checkout["Simulated Checkout (Separated Tax/Shipping)"]
  Checkout --> Order["Order Timeline & Invoice (/buyer/orders/id)"]
  Branch -- Wholesale --> Brief["Submit Brief (/wholesale)"]`,
  },
  {
    id: "06-wholesale-allocation-algorithm",
    title: "Deterministic Wholesale Allocation Algorithm",
    explanation:
      "Executes strictly in TypeScript without LLM arithmetic: filters workshops by craft, district, material, quality tier, and budget, computes net capacity after commitments and buffers, and returns either a feasible plan or shortfall with earliest feasible date.",
    code: `flowchart TD
  Req["Wholesale Request (Qty, Craft, Material, Budget, Deadline)"] --> Filter["Filter Eligible Workshops"]
  Filter --> NetCap["Compute Net Slots = total - committed (Mon-Sat, Finishing Buffer)"]
  NetCap --> Rank["Sort by Lowest Unit Price, Then Highest Capacity"]
  Rank --> Allocate["Greedy Split Across Workshops"]
  Allocate --> Done{"Shortfall == 0?"}
  Done -- Yes --> Feasible["Return Feasible Plan & Subtotal"]
  Done -- No --> Search["Scan Forward up to +180 Days"]
  Search --> Shortfall["Return Partial Plan + Shortfall + Earliest Feasible Date"]
  Feasible --> Publish["Cooperative Adjusts & Publishes Proposals"]
  Shortfall --> Publish`,
  },
  {
    id: "07-distributed-order-fulfilment",
    title: "Distributed Order Fulfilment Sequence",
    explanation:
      "Shows how a single 60-piece London boutique order is allocated, accepted individually by workshops with atomic capacity reservations, progressed in Hindi, and aggregated live for the buyer.",
    code: `sequenceDiagram
  actor Buyer
  actor Coop as Cooperative Manager
  actor Artisan as Workshop Leads (A-D)
  participant DB as PostgreSQL

  Buyer->>DB: Submit 60-piece brief (WHL-2026-0101)
  Coop->>DB: Run deterministic allocation preview
  Coop->>DB: Persist PENDING_ACCEPTANCE proposals
  Artisan->>DB: Accept assigned share (Hindi UI)
  DB-->>DB: Atomic UPDATE committed_units + take <= total_units
  Artisan->>DB: Record completed & QA units
  Buyer->>DB: Reload /buyer/orders/ord-whl-60-live
  DB-->>Buyer: 60 ordered · 42 completed · 12 QA · 6 in work`,
  },
  {
    id: "08-supply-chain-lifecycle",
    title: "Chikankari Supply-Chain Lifecycle",
    explanation:
      "Physical workshop stages recorded as append-only Craft Passport provenance events for the flagship Lucknow Chikankari collection.",
    code: `flowchart LR
  S1["1. Cotton Fabric Received"] --> S2["2. Wooden Block Print"]
  S2 --> S3["3. Hand Embroidery"]
  S3 --> S4["4. Wash & Finishing"]
  S4 --> S5["5. Quality Inspection"]
  S5 --> S6["6. Workshop Verification"]
  S6 --> S7["7. Packed w/ QR Tag"]
  S7 --> S8["8. Dispatched"]`,
  },
  {
    id: "09-order-state-machine",
    title: "Order State Machine",
    explanation:
      "Explicit transitions enforced server-side in src/lib/order-lifecycle.ts. Cancellation before dispatch atomically restores reserved workshop capacity.",
    code: `stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> REQUESTED
  REQUESTED --> UNDER_REVIEW
  REQUESTED --> ACCEPTED
  REQUESTED --> CANCELLED
  UNDER_REVIEW --> QUOTED
  QUOTED --> ACCEPTED
  ACCEPTED --> IN_PRODUCTION
  ACCEPTED --> CANCELLED
  IN_PRODUCTION --> QUALITY_CHECK
  IN_PRODUCTION --> DISPUTED
  QUALITY_CHECK --> PACKED
  PACKED --> DISPATCHED
  DISPATCHED --> DELIVERED
  DELIVERED --> DISPUTED
  CANCELLED --> [*]`,
  },
  {
    id: "10-deployment-architecture",
    title: "Deployment & Mode Architecture",
    explanation:
      "Clearly distinguishes the implemented local demonstration runtime (embedded PGlite + local uploads) from the proposed production deployment on Vercel (bom1), Neon PostgreSQL, and Blob storage.",
    code: `flowchart TB
  subgraph Demo["Implemented Local Demo Mode (DATABASE_URL unset)"]
    D1["Next.js Server (Node 22)"] --> D2[("PGlite ./.taana-data/pgdata")]
    D1 --> D3["Local Disk ./public/uploads"]
  end

  subgraph Prod["Proposed Production Deployment (Connected Mode)"]
    GH["GitHub Actions CI (Lint, TSC, Vitest, Build)"] --> V["Vercel (bom1 Region)"]
    V --> N[("Neon Serverless PostgreSQL (Pooled TLS)")]
    V --> B["Vercel Blob Object Storage"]
    V -.-> G["Google Gemini API (@google/genai)"]
  end`,
  },
  {
    id: "11-security-trust-boundaries",
    title: "Security & Trust Boundaries",
    explanation:
      "Illustrates strict server-side separation between public Craft Passport fields, private artisan/profile PII, role-scoped workspace APIs, and isolated demo accounts.",
    code: `flowchart LR
  Public["Public Unauthenticated Zone"] -->|"No PII, Consented Name Only"| PassAPI["/api/passports & /api/verify"]
  DemoSwitch["/demo Role Switch"] -->|"Excludes ADMIN"| Session["HttpOnly HS256 JWT Cookie"]
  Login["/api/auth/login (bcrypt)"] --> Session
  Session --> RBAC["Server-Side RBAC & Workshop Ownership Check"]
  RBAC --> Private["Private Workspace Data & Mutations"]
  Secrets["Server Env (DATABASE_URL, GEMINI_API_KEY, AUTH_SECRET)"] -. "Never Sent to Client" .-> Private`,
  },
  {
    id: "12-gemini-integration-workflow",
    title: "Gemini AI Integration Workflow",
    explanation:
      "Server-only @google/genai pipeline reading GEMINI_MODEL from environment, validating JSON strictly with Zod, enforcing anti-fabrication rules, and returning explicit unavailable states without breaking manual flows.",
    code: `flowchart LR
  Req["Artisan / Buyer / Coop Request"] --> Check{"GEMINI_API_KEY & GEMINI_MODEL Set?"}
  Check -- No --> Unavail["HTTP 503: Explicit Unavailable State"]
  Unavail --> Fallback["UI Shows Full Manual Workflow"]
  Check -- Yes --> Call["@google/genai (15s Timeout, JSON Mode)"]
  Call --> Parse{"Zod Schema Validation"}
  Parse -- Fail --> Err["HTTP 502: Safe Error + Manual Fallback"]
  Parse -- Pass --> Human["Structured Draft Returned for Human Review"]`,
  },
];

async function main() {
  const mermaidScript = fs.readFileSync(
    path.join(process.cwd(), "node_modules", "mermaid", "dist", "mermaid.min.js"),
    "utf8"
  );

  const browser = await chromium.launch({
    headless: true,
    executablePath: "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const indexMd = [
    "# TAANA Architecture & Workflow Diagrams",
    "",
    "All diagrams are generated directly from editable Mermaid sources (`.mmd`) into crisp `.svg` and high-resolution `.png` files matching the TAANA visual palette.",
    "",
  ];

  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });

    for (const d of DIAGRAMS) {
      fs.writeFileSync(path.join(OUT_DIR, `${d.id}.mmd`), d.code.trim() + "\n", "utf8");

      const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body {
      margin: 0;
      padding: 36px 40px 40px 40px;
      background: #F8F6EF;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #202924;
      display: inline-block;
      min-width: 900px;
    }
    .frame {
      border: 1px solid #DCDDD3;
      border-radius: 10px;
      background: #FFFFFF;
      padding: 28px 32px;
    }
    .kicker {
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #A17A48;
      margin: 0 0 6px 0;
      font-weight: 600;
    }
    h1 {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 28px;
      font-weight: 400;
      color: #173F35;
      margin: 0 0 8px 0;
    }
    p.desc {
      font-size: 13px;
      color: #626D64;
      margin: 0 0 22px 0;
      max-width: 820px;
      line-height: 1.5;
    }
    #diagram {
      display: flex;
      justify-content: center;
    }
    #diagram svg {
      max-width: 100%;
      height: auto;
    }
  </style>
</head>
<body>
  <div class="frame">
    <p class="kicker">TAANA · Hack Uttar Pradesh 2026 · Team QUAD</p>
    <h1>${d.title}</h1>
    <p class="desc">${d.explanation}</p>
    <div id="diagram"></div>
  </div>
  <script>${mermaidScript}</script>
  <script>
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'loose',
      themeVariables: {
        background: '#F8F6EF',
        primaryColor: '#EEE9DE',
        primaryTextColor: '#172D27',
        primaryBorderColor: '#173F35',
        lineColor: '#173F35',
        secondaryColor: '#E6F1ED',
        tertiaryColor: '#FAF2E3',
        noteBkgColor: '#FAF2E3',
        noteTextColor: '#202924',
        noteBorderColor: '#A17A48',
        actorBkg: '#EEE9DE',
        actorBorder: '#173F35',
        actorTextColor: '#172D27',
        signalColor: '#173F35',
        signalTextColor: '#172D27',
        edgeLabelBackground: '#F8F6EF',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px'
      }
    });
    window.__render = async (src) => {
      const { svg } = await mermaid.render('svg-${d.id}', src);
      document.getElementById('diagram').innerHTML = svg;
      return svg;
    };
  </script>
</body>
</html>`;

      await page.setContent(html, { waitUntil: "load" });
      const svg = await page.evaluate((code) => window.__render(code), d.code);
      fs.writeFileSync(path.join(OUT_DIR, `${d.id}.svg`), svg, "utf8");

      const frame = page.locator(".frame");
      await frame.screenshot({ path: path.join(OUT_DIR, `${d.id}.png`) });
      console.log(`Rendered ${d.id} (.mmd, .svg, .png)`);

      indexMd.push(
        `## ${d.title}`,
        "",
        d.explanation,
        "",
        `- Source: [\`${d.id}.mmd\`](./${d.id}.mmd) · Vector: [\`${d.id}.svg\`](./${d.id}.svg) · Image: [\`${d.id}.png\`](./${d.id}.png)`,
        "",
        `![${d.title}](./${d.id}.png)`,
        ""
      );
    }
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(OUT_DIR, "README.md"), indexMd.join("\n"), "utf8");
  console.log("All 12 diagrams rendered successfully.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
