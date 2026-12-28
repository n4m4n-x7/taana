import { PALETTE } from "./diagram-engine.mjs";

export const DIAGRAMS_PART_1 = [
  // =========================================================================
  // 01 — SYSTEM ARCHITECTURE (PRESENTATION OVERVIEW)
  // =========================================================================
  {
    id: "01-system-architecture",
    code: "01",
    title: "System Architecture — Presentation Overview",
    subtitle: "Four roles connected through Next.js 16 App Router, domain engines, PostgreSQL & optional AI",
    width: 1680,
    height: 940,
    zones: [
      { x: 36, y: 108, w: 224, h: 686, label: "1. Actors & Clients", variant: "zoneNeutral" },
      { x: 300, y: 108, w: 720, h: 686, label: "2. Next.js 16 Application (Node.js Runtime)", meta: "App Router · Turbopack", variant: "zoneSage" },
      { x: 1060, y: 108, w: 584, h: 422, label: "3. Data, Storage & Implemented AI", variant: "zoneNeutral" },
      { x: 1060, y: 556, w: 584, h: 238, label: "4. External Integrations (Future / Unwired)", variant: "zoneFuture", dashed: true },
    ],
    nodes: [
      // Actors
      { x: 56, y: 168, w: 184, h: 76, label: "Buyer", sub: ["Domestic & international", "Marketplace, bag, wholesale"], variant: "neutral", step: 1 },
      { x: 56, y: 294, w: 184, h: 76, label: "Artisan", sub: ["Mobile Hindi / English", "Products, capacity, QR labels"], variant: "neutral", step: 2 },
      { x: 56, y: 420, w: 184, h: 76, label: "Cooperative", sub: ["Allocation desk, QA oversight", "Verification review queue"], variant: "neutral", step: 3 },
      { x: 56, y: 546, w: 184, h: 76, label: "Administrator / Reviewer", sub: ["Audit reports, revocations", "Demo excludes ADMIN"], variant: "accent", step: 4 },
      { x: 56, y: 672, w: 184, h: 76, label: "Public QR Verifier", sub: ["Unauthenticated /verify", "Camera (jsQR) or manual ID"], variant: "neutral" },

      // Next.js App
      { x: 326, y: 162, w: 668, h: 86, label: "Next.js 16 App Router — 42 Pages & 33 REST Route Handlers", sub: ["SSR Server Components + Client islands · HTTP headers via next.config.ts (no middleware/proxy file)", "Public storefront, /buyer, /artisan, /cooperative, /admin, /demo, /api/**"], variant: "primary" },

      { x: 326, y: 286, w: 206, h: 92, label: "Authentication & RBAC", sub: ["jose HS256 JWT cookie", "bcryptjs · HttpOnly Lax", "canManageWorkshop()"], variant: "neutral" },
      { x: 557, y: 286, w: 206, h: 92, label: "Application Services", sub: ["queries.ts · money.ts (paise)", "order-lifecycle.ts (12-state)", "Zod request validation"], variant: "neutral" },
      { x: 788, y: 286, w: 206, h: 92, label: "QR & Localization", sub: ["qrcode SVG / PNG output", "jsqr client camera decode", "Cookie EN / HI dictionary"], variant: "neutral" },

      { x: 326, y: 420, w: 320, h: 108, label: "Capacity Allocation Engine", sub: ["Pure deterministic TypeScript (zero LLM math)", "Craft, district, material, tier & budget filters", "Mon–Sat prorating, finishing buffer, shortfalls"], variant: "secondary" },
      { x: 674, y: 420, w: 320, h: 108, label: "Craft Passport Service", sub: ["Append-only provenance_events ledger", "SHA-256 hash chain + HMAC-SHA256", "6 distinct trust states (not blockchain)"], variant: "secondary" },

      { x: 326, y: 568, w: 320, h: 92, label: "Gemini AI Service (Optional)", sub: ["Server-only @google/genai wrapper", "Reads GEMINI_API_KEY + GEMINI_MODEL", "Zod validation + explicit manual fallback"], variant: "accent" },
      { x: 674, y: 568, w: 320, h: 92, label: "Storage & Checkout Adapters", sub: ["storage.ts: Blob or local ./public/uploads", "Simulated DEMO_LEDGER checkout", "No real payments processed in MVP"], variant: "neutral" },

      { x: 326, y: 696, w: 668, h: 66, type: "note", boldFirst: true, label: ["Dual-Mode Guarantee (No Silent Fallback)", "TAANA_MODE=connected requires DATABASE_URL and fails fast if absent; unset/demo uses local PGlite with banner."], variant: "primary" },

      // Data & Implemented External
      { x: 1094, y: 170, w: 256, h: 112, type: "db", label: "Neon PostgreSQL", sub: ["Connected mode (pg Pool TLS)", "34 tables · Drizzle ORM", "Transactional reservations"], variant: "primary" },
      { x: 1372, y: 170, w: 244, h: 112, type: "db", label: "Local PGlite DB", sub: ["Explicit demo mode only", "./.taana-data/pgdata", "Auto-migrates & seeds once"], variant: "secondary" },

      { x: 1094, y: 318, w: 256, h: 94, label: "Object Storage", sub: ["Vercel Blob REST (if token set)", "Local ./public/uploads (demo)", "JPEG / PNG / WebP ≤ 5 MB"], variant: "neutral" },
      { x: 1372, y: 318, w: 244, h: 94, label: "Google Gemini API", sub: ["Optional external HTTPS", "4 structured AI endpoints", "15s timeout + fallback"], variant: "accent" },

      { x: 1094, y: 438, w: 522, h: 66, label: "GitHub Pages Static Showcase (Separate Artifact)", sub: ["gh-pages-src/index.html → pages-dist/ via GitHub Actions", "Client-only demo preview; does not run Next.js API routes or PostgreSQL"], variant: "neutral" },

      // Future dashed
      { x: 1094, y: 604, w: 246, h: 72, label: "Stripe / Razorpay", sub: ["Env placeholders in .env.example", "Not wired to checkout route"], variant: "future" },
      { x: 1370, y: 604, w: 246, h: 72, label: "S3-Compatible Storage", sub: ["STORAGE_* vars declared only", "Adapter not implemented yet"], variant: "future" },
      { x: 1094, y: 698, w: 246, h: 72, label: "Live FX & Export Couriers", sub: ["Currently fixed estimates", "DAP / Domestic demo ledger"], variant: "future" },
      { x: 1370, y: 698, w: 246, h: 72, label: "SMS / WhatsApp / Voice", sub: ["Planned for artisan OTP &", "voice-note onboarding pilot"], variant: "future" },
    ],
    edges: [
      { pts: [[240, 206], [326, 206]], variant: "primary" },
      { pts: [[240, 332], [278, 332], [278, 220], [326, 220]], variant: "primary" },
      { pts: [[240, 458], [286, 458], [286, 232], [326, 232]], variant: "primary" },
      { pts: [[240, 584], [292, 584], [292, 240], [326, 240]], variant: "accent" },
      { pts: [[240, 710], [296, 710], [296, 246], [326, 246]], variant: "normal" },

      { pts: [[429, 248], [429, 286]], variant: "primary" },
      { pts: [[660, 248], [660, 286]], variant: "primary" },
      { pts: [[891, 248], [891, 286]], variant: "primary" },

      { pts: [[486, 378], [486, 420]], variant: "normal" },
      { pts: [[834, 378], [834, 420]], variant: "normal" },

      { pts: [[486, 528], [486, 568]], variant: "normal", dashed: true },
      { pts: [[834, 528], [834, 568]], variant: "normal" },

      // Next.js -> Data / External
      { pts: [[994, 210], [1094, 210]], variant: "primary", label: "Drizzle SQL" },
      { pts: [[1350, 226], [1372, 226]], variant: "normal", noArrow: true, dashed: true, label: "OR" },
      { pts: [[994, 614], [1038, 614], [1038, 365], [1094, 365]], variant: "normal" },
      { pts: [[646, 614], [658, 614], [658, 550], [1044, 550], [1044, 342], [1494, 342], [1494, 318]], variant: "accent", dashed: true, label: "HTTPS (opt.)" },

      // Future dashed connectors
      { pts: [[994, 636], [1048, 636], [1048, 640], [1094, 640]], variant: "future", dashed: true },
      { pts: [[1048, 640], [1048, 734], [1094, 734]], variant: "future", dashed: true },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Core platform / connected DB" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Deterministic domain engine" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Sensitive / optional AI boundary" },
      { kind: "box", fill: PALETTE.futureFill, stroke: PALETTE.futureBorder, dashed: true, label: "Planned / unwired future service" },
      { kind: "line", color: PALETTE.connector, dashed: true, label: "Optional / fallback path" },
    ],
    footerNote: "Grounded in package.json, src/db/index.ts, src/lib/config.ts, src/lib/auth.ts, src/lib/storage.ts, src/lib/gemini.ts, and next.config.ts.",
    mermaid: `flowchart TB
  subgraph Clients["Actors & Browsers"]
    B["Buyer (Domestic / Export)"]
    A["Artisan Mobile (Hindi / EN)"]
    C["Cooperative Manager"]
    R["Reviewer / Administrator"]
    P["Public QR Verifier (/verify)"]
  end

  subgraph App["Next.js 16 App Router (Node Runtime)"]
    UI["42 Pages & 33 API Route Handlers"]
    Auth["Auth & RBAC (jose JWT + bcryptjs)"]
    Svc["Application Services (queries, money, lifecycle)"]
    QR["QR & i18n (qrcode, jsqr, EN/HI)"]
    Cap["Capacity Allocation Engine (deterministic)"]
    Pass["Craft Passport Service (SHA-256 + HMAC)"]
    Gem["Gemini AI Service (server-only)"]
    Store["Storage & Simulated Checkout Adapters"]
  end

  subgraph Data["Implemented Data & Optional Services"]
    Neon[("Neon PostgreSQL (pg Pool TLS)")]
    PGlite[("Local PGlite Demo DB")]
    Blob["Vercel Blob / Local ./public/uploads"]
    AI["Google Gemini API (@google/genai)"]
    Pages["GitHub Pages Static Showcase"]
  end

  subgraph Future["Future / Unwired Integrations"]
    Pay["Stripe / Razorpay"]
    S3["S3-Compatible Storage"]
    FX["Live FX & Export Couriers"]
    Msg["SMS / WhatsApp / Voice"]
  end

  B & A & C & R & P --> UI
  UI --> Auth & Svc & QR
  Svc --> Cap & Pass & Store
  UI -. optional .-> Gem
  Svc --> Neon
  Svc -. demo mode .-> PGlite
  Store --> Blob
  Gem -. HTTPS .-> AI
  Store -. future .-> Pay
  Store -. future .-> S3
  Svc -. future .-> FX
  UI -. future .-> Msg`,
  },

  // =========================================================================
  // 01b — SYSTEM ARCHITECTURE (DETAILED ENGINEERING VIEW)
  // =========================================================================
  {
    id: "01b-system-architecture-detailed",
    code: "01B",
    title: "System Architecture — Detailed Engineering View",
    subtitle: "Exact Next.js route groups, 33 API handlers, domain modules, Drizzle adapters & security headers",
    width: 1760,
    height: 1020,
    zones: [
      { x: 36, y: 108, w: 300, h: 770, label: "Browser & App Router Surfaces (42 Pages)", variant: "zoneNeutral" },
      { x: 368, y: 108, w: 468, h: 770, label: "REST API Layer (33 Node Route Handlers)", meta: "src/app/api/**", variant: "zoneSage" },
      { x: 868, y: 108, w: 416, h: 770, label: "Domain & Server Modules", meta: "src/lib/* · src/server/*", variant: "zoneSage" },
      { x: 1316, y: 108, w: 408, h: 500, label: "Persistence & Active Integrations", variant: "zoneNeutral" },
      { x: 1316, y: 632, w: 408, h: 246, label: "Future / Planned Only", variant: "zoneFuture", dashed: true },
    ],
    nodes: [
      // Pages column
      { x: 56, y: 162, w: 260, h: 104, label: "Public Storefront (13 routes)", sub: ["/ · /marketplace · /products/[slug]", "/districts · /districts/[slug] · /artisans/[slug]", "/passport/[publicId] · /verify · /wholesale", "/about · /login · /register · /demo"], variant: "neutral", align: "left" },
      { x: 56, y: 290, w: 260, h: 86, label: "Buyer Workspace (7 routes)", sub: ["/buyer · /buyer/orders · /[id]", "/buyer/quotes · /[id]", "/buyer/saved · /buyer/profile"], variant: "neutral", align: "left" },
      { x: 56, y: 400, w: 260, h: 98, label: "Artisan Workspace (11 routes)", sub: ["/artisan · /products · /new · /[id]/edit", "/orders · /[id] · /requests · /capacity", "/passports · /earnings · /profile"], variant: "secondary", align: "left" },
      { x: 56, y: 522, w: 260, h: 82, label: "Cooperative Workspace (5 routes)", sub: ["/cooperative · /artisans · /orders", "/cooperative/allocation · /verification"], variant: "neutral", align: "left" },
      { x: 56, y: 628, w: 260, h: 82, label: "Admin / Reviewer (5 routes)", sub: ["/admin · /verifications · /products", "/admin/orders · /admin/reports"], variant: "accent", align: "left" },
      { x: 56, y: 734, w: 260, h: 118, type: "note", boldFirst: true, label: ["HTTP Headers (next.config.ts)", "nosniff · SAMEORIGIN", "Referrer strict-origin", "camera=(self) for jsQR", "No middleware/proxy file"], variant: "primary" },

      // API column
      { x: 392, y: 162, w: 420, h: 96, label: "Auth, Session & Preferences (7)", sub: ["POST /api/auth/{login,register,logout,demo}", "GET /api/auth/me · POST /api/locale · GET /api/health", "Note: /demo strictly blocks ADMIN role"], variant: "neutral", align: "left" },
      { x: 392, y: 278, w: 420, h: 88, label: "Catalogue, Bag & Checkout (5)", sub: ["GET /api/products · /api/products/[slug]", "GET/POST/DELETE /api/cart · /api/wishlist", "POST /api/checkout (stock tx + DEMO_LEDGER)"], variant: "neutral", align: "left" },
      { x: 392, y: 386, w: 420, h: 96, label: "Orders & Wholesale Allocation (6)", sub: ["GET/POST /api/orders · GET /api/orders/[id]", "POST /api/orders/[id]/transition (12-state FSM)", "POST /api/wholesale/requests · /[id]/allocate", "POST /api/wholesale/allocations/[id]/respond"], variant: "secondary", align: "left" },
      { x: 392, y: 502, w: 420, h: 96, label: "Craft Passport & Verification (7)", sub: ["GET /api/verify · GET /api/passports/[publicId]", "GET /api/passports/[publicId]/qr (SVG | PNG)", "POST .../events · .../report · .../revoke", "POST /api/cooperative/verifications/[id]"], variant: "secondary", align: "left" },
      { x: 392, y: 618, w: 420, h: 88, label: "Artisan Operations (4)", sub: ["GET/POST /api/artisan/capacity", "GET/POST /api/artisan/products · PATCH /[id]", "POST /api/artisan/upload (JPEG/PNG/WebP ≤5MB)"], variant: "neutral", align: "left" },
      { x: 392, y: 726, w: 420, h: 96, label: "Server-Only Gemini AI Routes (4)", sub: ["POST /api/ai/listing-assistant", "POST /api/ai/wholesale-interpret", "POST /api/ai/translate", "POST /api/ai/allocation-explain"], variant: "accent", align: "left" },

      // Domain modules
      { x: 892, y: 162, w: 368, h: 82, label: "src/lib/auth.ts & config.ts", sub: ["HS256 JWT (7d) · bcryptjs cost 10", "Fail-fast mode check · secret guard in prod"], variant: "primary", align: "left" },
      { x: 892, y: 266, w: 368, h: 82, label: "src/server/queries.ts", sub: ["Public projections exclude phone/address/KYC", "Distributed order aggregation queries"], variant: "neutral", align: "left" },
      { x: 892, y: 370, w: 368, h: 84, label: "src/lib/capacity-engine.ts", sub: ["Mon–Sat net slots · finishing buffer", "Price-ranked split · earliestFeasibleDate"], variant: "secondary", align: "left" },
      { x: 892, y: 476, w: 368, h: 84, label: "src/lib/order-lifecycle.ts & money.ts", sub: ["12-state transition table + role matrix", "Integer paise math · indicative FX estimates"], variant: "neutral", align: "left" },
      { x: 892, y: 582, w: 368, h: 84, label: "src/lib/provenance.ts & qr.ts", sub: ["Canonical JSON → SHA-256 chain + HMAC", "timingSafeEqual() · qrcode SVG/PNG buffers"], variant: "secondary", align: "left" },
      { x: 892, y: 688, w: 368, h: 84, label: "src/lib/gemini.ts", sub: ["@google/genai · AbortController 15s timeout", "JSON fence strip → Zod strict validation"], variant: "accent", align: "left" },
      { x: 892, y: 792, w: 368, h: 64, label: "src/lib/storage.ts", sub: ["SHA-256 digest · Blob PUT or ./public/uploads"], variant: "neutral", align: "left" },

      // Persistence & external
      { x: 1344, y: 168, w: 352, h: 120, type: "db", label: "Neon / Standard PostgreSQL", sub: ["pg Pool (max: 10, TLS rejectUnauth: true)", "Opt-in neon-http via TAANA_USE_NEON_HTTP", "34 Drizzle tables · drizzle/0000_*.sql"], variant: "primary" },
      { x: 1344, y: 316, w: 352, h: 98, type: "db", label: "Embedded PGlite (Demo Only)", sub: ["@electric-sql/pglite → ./.taana-data/pgdata", "Auto-migrate & idempotent seed if empty"], variant: "secondary" },
      { x: 1344, y: 440, w: 352, h: 70, label: "Vercel Blob / Local Disk", sub: ["blob.vercel-storage.com (BLOB_READ_WRITE_TOKEN)", "Fallback: public/uploads/ (demo only)"], variant: "neutral" },
      { x: 1344, y: 530, w: 352, h: 60, label: "Google Gemini API (HTTPS)", sub: ["Env: GEMINI_API_KEY + GEMINI_MODEL (no hardcode)"], variant: "accent" },

      // Future
      { x: 1344, y: 680, w: 352, h: 48, label: "Payments — Stripe / Razorpay (env only)", variant: "future" },
      { x: 1344, y: 740, w: 352, h: 48, label: "Object Storage — S3 Adapter (env only)", variant: "future" },
      { x: 1344, y: 800, w: 352, h: 48, label: "Live FX · Courier Tracking · SMS / OTP", variant: "future" },
    ],
    edges: [
      { pts: [[316, 214], [392, 214]], variant: "normal" },
      { pts: [[316, 333], [392, 333]], variant: "normal" },
      { pts: [[316, 449], [392, 449]], variant: "primary" },
      { pts: [[316, 563], [392, 563]], variant: "normal" },
      { pts: [[316, 669], [392, 669]], variant: "accent" },

      { pts: [[812, 206], [892, 206]], variant: "primary" },
      { pts: [[812, 316], [892, 316]], variant: "normal" },
      { pts: [[812, 422], [892, 412]], variant: "primary" },
      { pts: [[812, 540], [892, 620]], variant: "primary" },
      { pts: [[812, 664], [850, 664], [850, 822], [892, 822]], variant: "normal" },
      { pts: [[812, 770], [854, 770], [854, 730], [892, 730]], variant: "accent" },

      { pts: [[1260, 204], [1344, 204]], variant: "primary" },
      { pts: [[1260, 308], [1302, 308], [1302, 240], [1344, 240]], variant: "primary" },
      { pts: [[1260, 308], [1302, 308], [1302, 365], [1344, 365]], variant: "normal", dashed: true },
      { pts: [[1260, 518], [1302, 518], [1302, 260], [1344, 260]], variant: "normal" },
      { pts: [[1260, 824], [1296, 824], [1296, 475], [1344, 475]], variant: "normal" },
      { pts: [[1260, 730], [1308, 730], [1308, 560], [1344, 560]], variant: "accent", dashed: true },
      { pts: [[1260, 836], [1290, 836], [1290, 764], [1344, 764]], variant: "future", dashed: true },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Security / authoritative data path" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Core domain logic & provenance" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Privileged or optional AI boundary" },
      { kind: "box", fill: PALETTE.futureFill, stroke: PALETTE.futureBorder, dashed: true, label: "Declared env vars / future only" },
    ],
    footerNote: "Route counts verified via src/app/** and src/app/api/** (42 UI pages, 33 API route handlers, 13 src/lib modules).",
    mermaid: `flowchart LR
  subgraph Pages["42 App Router Pages"]
    Pub["Public (13)"]
    Buy["Buyer (7)"]
    Art["Artisan (11)"]
    Coop["Cooperative (5)"]
    Adm["Admin/Reviewer (5)"]
  end
  subgraph API["33 REST Handlers (/api/**)"]
    AuthAPI["Auth/Locale/Health (7)"]
    CatAPI["Products/Cart/Wishlist/Checkout (5)"]
    OrdAPI["Orders & Wholesale (6)"]
    PassAPI["Passports & Verification (7)"]
    ArtAPI["Artisan Products/Capacity/Upload (4)"]
    AiAPI["Gemini AI Endpoints (4)"]
  end
  subgraph Lib["src/lib & src/server"]
    Auth["auth.ts + config.ts"]
    Queries["queries.ts"]
    Cap["capacity-engine.ts"]
    FSM["order-lifecycle.ts + money.ts"]
    Prov["provenance.ts + qr.ts"]
    Gem["gemini.ts"]
    Store["storage.ts"]
  end
  subgraph DB["Persistence"]
    Neon[("Neon PostgreSQL (pg Pool)")]
    PGlite[("PGlite Local Demo")]
    Blob["Vercel Blob / public/uploads"]
    GeminiAPI["Google Gemini API"]
  end
  Pub --> CatAPI & PassAPI & AuthAPI
  Buy --> OrdAPI & CatAPI
  Art --> ArtAPI & AiAPI & OrdAPI
  Coop --> OrdAPI & PassAPI
  Adm --> PassAPI & OrdAPI
  AuthAPI --> Auth
  CatAPI --> Queries & FSM
  OrdAPI --> Cap & FSM
  PassAPI --> Prov & Queries
  ArtAPI --> Store
  AiAPI --> Gem
  Queries & Cap & FSM & Prov --> Neon
  Queries -. demo .-> PGlite
  Store --> Blob
  Gem -. optional .-> GeminiAPI`,
  },

  // =========================================================================
  // 02 — ENTITY RELATIONSHIP DIAGRAM (SIMPLIFIED PRESENTATION)
  // =========================================================================
  {
    id: "02-entity-relationship-diagram",
    code: "02",
    title: "Entity Relationship Diagram — Core Domain",
    subtitle: "Simplified view of 14 central tables out of 34 normalized PostgreSQL tables (see 02B for full schema)",
    width: 1680,
    height: 920,
    zones: [
      { x: 36, y: 108, w: 344, h: 686, label: "Identity & Geography", variant: "zoneNeutral" },
      { x: 408, y: 108, w: 386, h: 686, label: "Catalogue & Workshops", variant: "zoneSage" },
      { x: 822, y: 108, w: 386, h: 686, label: "Craft Passport & Provenance", variant: "zoneNeutral" },
      { x: 1236, y: 108, w: 408, h: 686, label: "Wholesale, Capacity & Orders", variant: "zoneSage" },
    ],
    nodes: [
      // Col 1
      { x: 64, y: 162, w: 288, h: 124, type: "entity", variant: "primary", label: "users", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "", name: "email (unique)", type: "text" },
        { key: "FK", name: "role → roles.code", type: "enum" },
        { key: "", name: "is_demo_account", type: "bool" },
        { key: "", name: "preferred_locale", type: "text" },
      ] },
      { x: 64, y: 334, w: 288, h: 112, type: "entity", label: "districts", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "", name: "slug (unique)", type: "text" },
        { key: "", name: "name_en / name_hi", type: "text" },
        { key: "", name: "odop_product_en", type: "text" },
      ] },
      { x: 64, y: 492, w: 288, h: 112, type: "entity", label: "crafts", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "district_id", type: "text" },
        { key: "", name: "slug (unique)", type: "text" },
        { key: "", name: "name_en / name_hi", type: "text" },
      ] },
      { x: 64, y: 650, w: 288, h: 110, type: "entity", variant: "accent", label: "artisans", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "user_id · workshop_id", type: "text" },
        { key: "", name: "public_name (consented)", type: "text" },
        { key: "", name: "private_phone (hidden)", type: "text" },
      ] },

      // Col 2
      { x: 438, y: 162, w: 326, h: 132, type: "entity", variant: "primary", label: "workshops", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "district_id · craft_id", type: "text" },
        { key: "", name: "locality_public", type: "text" },
        { key: "", name: "weekly_capacity_units", type: "int" },
        { key: "", name: "finishing_buffer_days", type: "int" },
        { key: "", name: "wholesale_unit_price_paise", type: "bigint" },
      ] },
      { x: 438, y: 340, w: 326, h: 146, type: "entity", label: "products", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "artisan_id · workshop_id", type: "text" },
        { key: "FK", name: "district_id · craft_id", type: "text" },
        { key: "", name: "retail_price_paise", type: "bigint" },
        { key: "", name: "wholesale_price_paise", type: "bigint" },
        { key: "", name: "stock_qty · moq · lead_time", type: "int" },
      ] },
      { x: 438, y: 534, w: 326, h: 108, type: "entity", label: "product_instances", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "product_id · workshop_id", type: "text" },
        { key: "FK", name: "artisan_id", type: "text" },
        { key: "", name: "serial_code (unique)", type: "text" },
      ] },
      { x: 438, y: 678, w: 326, h: 86, type: "entity", label: "workshop_capacity", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "workshop_id · week_start", type: "uq" },
        { key: "", name: "total_units · committed_units", type: "int" },
      ] },

      // Col 3
      { x: 852, y: 162, w: 326, h: 148, type: "entity", variant: "primary", label: "craft_passports", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "", name: "public_id (unique)", type: "text" },
        { key: "FK", name: "instance_id (1:1)", type: "text" },
        { key: "", name: "trust_status (enum)", type: "enum" },
        { key: "", name: "is_revoked · revoked_reason", type: "bool" },
        { key: "", name: "current_chain_hash", type: "text" },
      ] },
      { x: 852, y: 356, w: 326, h: 148, type: "entity", variant: "accent", label: "provenance_events (append-only)", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "passport_id · seq (uq)", type: "int" },
        { key: "", name: "event_type · title_en/hi", type: "text" },
        { key: "", name: "prev_event_hash", type: "sha256" },
        { key: "", name: "event_hash · hmac_signature", type: "hmac" },
        { key: "FK", name: "supersedes_event_id", type: "text" },
      ] },
      { x: 852, y: 550, w: 326, h: 102, type: "entity", label: "verification_requests", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "passport_id · workshop_id", type: "text" },
        { key: "", name: "status · target_trust_status", type: "enum" },
      ] },
      { x: 852, y: 678, w: 326, h: 86, type: "entity", label: "qr_scan_events", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "passport_id (nullable)", type: "text" },
        { key: "", name: "method · outcome · suspicious", type: "text" },
      ] },

      // Col 4
      { x: 1266, y: 162, w: 348, h: 132, type: "entity", variant: "primary", label: "wholesale_requests", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "buyer_user_id · craft_id", type: "text" },
        { key: "", name: "quantity · required_material", type: "int" },
        { key: "", name: "max_unit_budget_paise", type: "bigint" },
        { key: "", name: "shortfall_units · status", type: "text" },
      ] },
      { x: 1266, y: 332, w: 348, h: 132, type: "entity", label: "orders", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "buyer_user_id · quote_id", type: "text" },
        { key: "", name: "status (12-state enum)", type: "enum" },
        { key: "", name: "total_payable_paise", type: "bigint" },
        { key: "", name: "is_simulated_payment", type: "bool" },
      ] },
      { x: 1266, y: 502, w: 348, h: 132, type: "entity", variant: "accent", label: "order_allocations", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "wholesale_request_id · order_id", type: "text" },
        { key: "FK", name: "workshop_id", type: "text" },
        { key: "", name: "allocated / completed / qa / in_prod", type: "int" },
        { key: "", name: "status (PENDING→ACCEPTED)", type: "enum" },
      ] },
      { x: 1266, y: 672, w: 348, h: 92, type: "entity", label: "capacity_reservations", fields: [
        { key: "PK", name: "id", type: "text" },
        { key: "FK", name: "allocation_id · workshop_id", type: "text" },
        { key: "", name: "week_start · reserved_units · status", type: "text" },
      ] },
    ],
    edges: [
      { pts: [[352, 390], [392, 390], [392, 228], [438, 228]], variant: "primary", label: "1:N" },
      { pts: [[208, 446], [208, 492]], variant: "normal", label: "1:N" },
      { pts: [[352, 705], [396, 705], [396, 412], [438, 412]], variant: "normal", label: "1:N" },
      { pts: [[601, 294], [601, 340]], variant: "primary", label: "1:N" },
      { pts: [[601, 486], [601, 534]], variant: "normal", label: "1:N" },
      { pts: [[764, 588], [806, 588], [806, 236], [852, 236]], variant: "primary", label: "1:1" },
      { pts: [[1015, 310], [1015, 356]], variant: "accent", label: "1:N" },
      { pts: [[1015, 504], [1015, 550]], variant: "normal" },
      { pts: [[1015, 652], [1015, 678]], variant: "normal", dashed: true },

      { pts: [[352, 210], [392, 210], [392, 134], [1440, 134], [1440, 162]], variant: "normal", label: "buyer 1:N" },
      { pts: [[1440, 294], [1440, 332]], variant: "normal", dashed: true },
      { pts: [[1440, 464], [1440, 502]], variant: "primary", label: "1:N" },
      { pts: [[1440, 634], [1440, 672]], variant: "accent", label: "1:N" },
      { pts: [[764, 720], [790, 720], [790, 778], [1228, 778], [1228, 720], [1266, 720]], variant: "accent", dashed: true, label: "reserves weekly slot" },
      { pts: [[764, 238], [808, 238], [808, 798], [1238, 798], [1238, 570], [1266, 570]], variant: "normal", label: "assigned" },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Primary aggregate entity" },
      { kind: "box", fill: PALETTE.accent, stroke: PALETTE.accent, label: "Security / append-only / lock table" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Supporting domain table" },
    ],
    footerNote: "Monetary amounts use integer minor units (paise, bigint). Full 34-table schema rendered in Diagram 02B.",
    mermaid: `erDiagram
  USERS ||--o{ WHOLESALE_REQUESTS : submits
  USERS ||--o{ ORDERS : places
  DISTRICTS ||--o{ CRAFTS : specializes
  DISTRICTS ||--o{ WORKSHOPS : hosts
  WORKSHOPS ||--o{ ARTISANS : includes
  WORKSHOPS ||--o{ WORKSHOP_CAPACITY : schedules
  WORKSHOPS ||--o{ PRODUCTS : produces
  PRODUCTS ||--o{ PRODUCT_INSTANCES : serializes
  PRODUCT_INSTANCES ||--|| CRAFT_PASSPORTS : identifies
  CRAFT_PASSPORTS ||--o{ PROVENANCE_EVENTS : appends
  CRAFT_PASSPORTS ||--o{ VERIFICATION_REQUESTS : reviews
  CRAFT_PASSPORTS ||--o{ QR_SCAN_EVENTS : logs
  WHOLESALE_REQUESTS ||--o{ ORDER_ALLOCATIONS : splits
  ORDERS ||--o{ ORDER_ALLOCATIONS : tracks
  WORKSHOPS ||--o{ ORDER_ALLOCATIONS : assigned
  ORDER_ALLOCATIONS ||--o{ CAPACITY_RESERVATIONS : reserves`,
  },

  // =========================================================================
  // 02b — FULL 34-TABLE ENTITY RELATIONSHIP SCHEMA
  // =========================================================================
  {
    id: "02b-entity-relationship-full",
    code: "02B",
    title: "Entity Relationship Diagram — Full 34-Table Schema",
    subtitle: "Complete Drizzle ORM inventory grouped by domain (drizzle/0000_init_taana_schema.sql)",
    width: 1760,
    height: 1020,
    zones: [
      { x: 36, y: 108, w: 318, h: 774, label: "Identity & Access (5 tables)", variant: "zoneNeutral" },
      { x: 374, y: 108, w: 318, h: 774, label: "ODOP & Catalogue (9 tables)", variant: "zoneSage" },
      { x: 712, y: 108, w: 318, h: 774, label: "Provenance & Trust (5 tables)", variant: "zoneNeutral" },
      { x: 1050, y: 108, w: 334, h: 774, label: "Wholesale & Orders (11 tables)", variant: "zoneSage" },
      { x: 1404, y: 108, w: 320, h: 774, label: "Commerce & Audit (4 tables)", variant: "zoneNeutral" },
    ],
    nodes: [
      // Identity (5)
      { x: 54, y: 156, w: 282, h: 66, type: "entity", label: "roles", fields: [{ key: "PK", name: "code (BUYER|ARTISAN|...)", type: "" }, { key: "", name: "label_en", type: "text" }] },
      { x: 54, y: 242, w: 282, h: 106, type: "entity", variant: "primary", label: "users", fields: [{ key: "PK", name: "id", type: "text" }, { key: "", name: "email (uq) · password_hash", type: "" }, { key: "FK", name: "role → roles.code", type: "" }, { key: "", name: "is_demo_account", type: "bool" }] },
      { x: 54, y: 368, w: 282, h: 80, type: "entity", label: "profiles", fields: [{ key: "PK", name: "user_id → users.id", type: "1:1" }, { key: "", name: "phone_private · city", type: "" }] },
      { x: 54, y: 468, w: 282, h: 82, type: "entity", variant: "future", headerFill: "#5D6B62", label: "accounts (future OAuth)", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "user_id → users.id", type: "" }] },
      { x: 54, y: 570, w: 282, h: 82, type: "entity", variant: "future", headerFill: "#5D6B62", label: "sessions (JWT used active)", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "user_id → users.id", type: "" }] },
      { x: 54, y: 690, w: 282, h: 158, type: "note", boldFirst: true, label: ["Active Auth Note", "Runtime uses signed HS256", "JWT cookies via jose.", "accounts & sessions tables", "are provisioned for future", "Auth.js / OAuth adapter."], variant: "primary" },

      // ODOP & Catalogue (8)
      { x: 392, y: 156, w: 282, h: 72, type: "entity", label: "districts", fields: [{ key: "PK", name: "id", type: "text" }, { key: "", name: "slug (uq) · odop_product", type: "" }] },
      { x: 392, y: 244, w: 282, h: 72, type: "entity", label: "crafts", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "district_id · gi_registered", type: "" }] },
      { x: 392, y: 332, w: 282, h: 86, type: "entity", variant: "primary", label: "workshops", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "district_id · craft_id", type: "" }, { key: "FK", name: "manager_user_id", type: "" }] },
      { x: 392, y: 434, w: 282, h: 72, type: "entity", label: "workshop_members", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "workshop_id · user_id", type: "uq" }] },
      { x: 392, y: 522, w: 282, h: 84, type: "entity", variant: "accent", label: "artisans (PII split)", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "user_id · workshop_id", type: "" }, { key: "", name: "public_name vs private_*", type: "" }] },
      { x: 392, y: 622, w: 282, h: 84, type: "entity", variant: "primary", label: "products", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "artisan · workshop · craft", type: "" }, { key: "", name: "retail/wholesale_paise", type: "" }] },
      { x: 392, y: 722, w: 136, h: 68, type: "entity", label: "product_images", fields: [{ key: "FK", name: "product_id", type: "" }, { key: "", name: "url", type: "" }] },
      { x: 538, y: 722, w: 136, h: 68, type: "entity", label: "product_variants", fields: [{ key: "FK", name: "product_id", type: "" }, { key: "", name: "sku/price", type: "" }] },
      { x: 392, y: 804, w: 282, h: 60, type: "entity", label: "product_instances", fields: [{ key: "FK", name: "product · workshop · artisan", type: "" }] },

      // Provenance (6)
      { x: 730, y: 156, w: 282, h: 100, type: "entity", variant: "primary", label: "craft_passports", fields: [{ key: "PK", name: "id · public_id (uq)", type: "" }, { key: "FK", name: "instance_id · product_id", type: "" }, { key: "", name: "trust_status · is_revoked", type: "" }] },
      { x: 730, y: 278, w: 282, h: 106, type: "entity", variant: "accent", label: "provenance_events", fields: [{ key: "PK", name: "id · (passport_id, seq)", type: "uq" }, { key: "FK", name: "issuer_user_id", type: "" }, { key: "", name: "prev/event_hash · hmac", type: "" }] },
      { x: 730, y: 406, w: 282, h: 86, type: "entity", label: "evidence_files", fields: [{ key: "FK", name: "passport_id · event_id", type: "" }, { key: "", name: "sha256_digest · url", type: "" }] },
      { x: 730, y: 514, w: 282, h: 86, type: "entity", label: "verification_requests", fields: [{ key: "FK", name: "passport_id · workshop_id", type: "" }, { key: "FK", name: "requested_by · reviewer", type: "" }] },
      { x: 730, y: 622, w: 282, h: 86, type: "entity", label: "qr_scan_events", fields: [{ key: "FK", name: "passport_id (nullable)", type: "" }, { key: "", name: "outcome · suspicious_flag", type: "" }] },
      { x: 730, y: 740, w: 282, h: 120, type: "note", boldFirst: true, label: ["Not a Public Blockchain", "Hash chain & HMAC-SHA256", "execute inside Node.js", "crypto and persist in", "PostgreSQL rows."], variant: "accent" },

      // Wholesale & Orders (11)
      { x: 1068, y: 156, w: 298, h: 58, type: "entity", label: "workshop_capacity", fields: [{ key: "FK", name: "workshop_id · week_start (uq)", type: "" }] },
      { x: 1068, y: 224, w: 298, h: 58, type: "entity", label: "wholesale_requests", fields: [{ key: "FK", name: "buyer_user_id · craft_id · dist", type: "" }] },
      { x: 1068, y: 292, w: 298, h: 58, type: "entity", label: "quotes", fields: [{ key: "FK", name: "wholesale_request_id · buyer", type: "" }] },
      { x: 1068, y: 360, w: 298, h: 58, type: "entity", label: "quote_items", fields: [{ key: "FK", name: "quote_id · workshop_id", type: "" }] },
      { x: 1068, y: 428, w: 298, h: 58, type: "entity", variant: "primary", label: "orders", fields: [{ key: "FK", name: "buyer · wholesale_req · quote", type: "" }] },
      { x: 1068, y: 496, w: 298, h: 58, type: "entity", label: "order_items", fields: [{ key: "FK", name: "order_id · product_id", type: "" }] },
      { x: 1068, y: 564, w: 298, h: 62, type: "entity", variant: "accent", label: "order_allocations", fields: [{ key: "FK", name: "wholesale_req · order · workshop", type: "" }] },
      { x: 1068, y: 636, w: 298, h: 62, type: "entity", variant: "accent", label: "capacity_reservations", fields: [{ key: "FK", name: "allocation_id · workshop_id", type: "" }] },
      { x: 1068, y: 708, w: 298, h: 56, type: "entity", label: "production_updates", fields: [{ key: "FK", name: "order_id · allocation_id · actor", type: "" }] },
      { x: 1068, y: 774, w: 144, h: 56, type: "entity", label: "payments", fields: [{ key: "FK", name: "order_id (DEMO)", type: "" }] },
      { x: 1222, y: 774, w: 144, h: 56, type: "entity", label: "shipments", fields: [{ key: "FK", name: "order_id (DAP)", type: "" }] },

      // Commerce & Audit (4)
      { x: 1422, y: 156, w: 284, h: 78, type: "entity", label: "wishlists", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "user_id · product_id", type: "uq" }] },
      { x: 1422, y: 254, w: 284, h: 78, type: "entity", label: "cart_items", fields: [{ key: "PK", name: "id · qty > 0 check", type: "" }, { key: "FK", name: "user_id · product_id", type: "uq" }] },
      { x: 1422, y: 352, w: 284, h: 78, type: "entity", label: "notifications", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "user_id · is_read", type: "" }] },
      { x: 1422, y: 450, w: 284, h: 86, type: "entity", variant: "primary", label: "audit_logs", fields: [{ key: "PK", name: "id", type: "text" }, { key: "FK", name: "actor_user_id (set null)", type: "" }, { key: "", name: "action · entity · metadata", type: "" }] },
      { x: 1422, y: 576, w: 284, h: 170, type: "note", boldFirst: true, label: ["Table Count Verification", "5  Identity & Access", "9  ODOP & Catalogue", "5  Provenance & Trust", "11 Wholesale & Orders", "4  Commerce & Audit", "────────────────────────", "34 Total pgTable() exports", "Source: src/db/schema.ts"], variant: "primary" },
    ],
    edges: [
      { pts: [[195, 222], [195, 242]], variant: "normal" },
      { pts: [[195, 348], [195, 368]], variant: "normal" },
      { pts: [[336, 295], [364, 295], [364, 470], [392, 470]], variant: "normal" },
      { pts: [[533, 228], [533, 244]], variant: "normal" },
      { pts: [[533, 316], [533, 332]], variant: "normal" },
      { pts: [[533, 418], [533, 434]], variant: "normal" },
      { pts: [[533, 506], [533, 522]], variant: "normal" },
      { pts: [[533, 606], [533, 622]], variant: "normal" },
      { pts: [[674, 834], [696, 834], [696, 206], [730, 206]], variant: "primary" },
      { pts: [[871, 256], [871, 278]], variant: "accent" },
      { pts: [[871, 384], [871, 406]], variant: "normal" },
      { pts: [[871, 492], [871, 514]], variant: "normal" },
      { pts: [[871, 600], [871, 622]], variant: "normal" },
      { pts: [[674, 375], [702, 375], [702, 144], [1042, 144], [1042, 185], [1068, 185]], variant: "primary" },
      { pts: [[1217, 282], [1217, 292]], variant: "normal" },
      { pts: [[1217, 350], [1217, 360]], variant: "normal" },
      { pts: [[1217, 418], [1217, 428]], variant: "normal" },
      { pts: [[1217, 486], [1217, 496]], variant: "normal" },
      { pts: [[1217, 626], [1217, 636]], variant: "accent" },
      { pts: [[1366, 460], [1394, 460], [1394, 492], [1422, 492]], variant: "primary" },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Core root table" },
      { kind: "box", fill: PALETTE.accent, stroke: PALETTE.accent, label: "Integrity / PII / lock table" },
      { kind: "box", fill: PALETTE.futureFill, stroke: PALETTE.futureBorder, dashed: true, label: "Schema ready (not active driver)" },
    ],
    footerNote: "All 34 pgTable() exports verified directly from src/db/schema.ts (5 + 9 + 5 + 11 + 4 = 34).",
    mermaid: `erDiagram
  ROLES ||--o{ USERS : assigns
  USERS ||--o| PROFILES : has
  USERS ||--o{ ACCOUNTS : future_oauth
  USERS ||--o{ SESSIONS : future_sessions
  DISTRICTS ||--o{ CRAFTS : specializes
  DISTRICTS ||--o{ WORKSHOPS : hosts
  WORKSHOPS ||--o{ WORKSHOP_MEMBERS : has
  WORKSHOPS ||--o{ ARTISANS : contains
  WORKSHOPS ||--o{ PRODUCTS : makes
  PRODUCTS ||--o{ PRODUCT_IMAGES : gallery
  PRODUCTS ||--o{ PRODUCT_VARIANTS : variants
  PRODUCTS ||--o{ PRODUCT_INSTANCES : serializes
  PRODUCT_INSTANCES ||--|| CRAFT_PASSPORTS : identifies
  CRAFT_PASSPORTS ||--o{ PROVENANCE_EVENTS : chains
  CRAFT_PASSPORTS ||--o{ EVIDENCE_FILES : attaches
  CRAFT_PASSPORTS ||--o{ VERIFICATION_REQUESTS : reviews
  CRAFT_PASSPORTS ||--o{ QR_SCAN_EVENTS : tracks
  WORKSHOPS ||--o{ WORKSHOP_CAPACITY : weekly_slots
  USERS ||--o{ WHOLESALE_REQUESTS : submits
  WHOLESALE_REQUESTS ||--o{ QUOTES : receives
  QUOTES ||--o{ QUOTE_ITEMS : lines
  USERS ||--o{ ORDERS : places
  ORDERS ||--o{ ORDER_ITEMS : lines
  ORDERS ||--o{ ORDER_ALLOCATIONS : splits
  ORDER_ALLOCATIONS ||--o{ CAPACITY_RESERVATIONS : locks
  ORDERS ||--o{ PRODUCTION_UPDATES : timeline
  ORDERS ||--o{ PAYMENTS : demo_ledger
  ORDERS ||--o{ SHIPMENTS : logistics
  USERS ||--o{ WISHLISTS : saves
  USERS ||--o{ CART_ITEMS : bag
  USERS ||--o{ NOTIFICATIONS : alerts
  USERS ||--o{ AUDIT_LOGS : records`,
  },

  // =========================================================================
  // 03 — CRAFT PASSPORT VERIFICATION (DECISION & TRUST STATES)
  // =========================================================================
  {
    id: "03-craft-passport-verification",
    code: "03",
    title: "Craft Passport Verification & Trust States",
    subtitle: "Separating raw identifier lookup from evidence-backed trust states (never assumes authenticity)",
    width: 1640,
    height: 920,
    zones: [
      { x: 36, y: 108, w: 1568, h: 170, label: "1. Input & Server Verification Pipeline", variant: "zoneNeutral" },
      { x: 36, y: 304, w: 1568, h: 224, label: "2. Explicit Trust State Classification (6 Distinct Outcomes)", variant: "zoneSage" },
      { x: 36, y: 562, w: 1568, h: 126, label: "3. Integrity Check, Audit Logging & Suspicious Tag Action", variant: "zoneNeutral" },
    ],
    nodes: [
      // Pipeline
      { x: 66, y: 156, w: 210, h: 86, label: "QR Scan or Manual Entry", sub: ["/verify (jsQR camera)", "or /passport/[publicId]"], variant: "neutral", step: 1 },
      { x: 332, y: 156, w: 224, h: 86, label: "extractPublicId()", sub: ["Parses /passport/<code>", "Normalizes UPPERCASE"], variant: "neutral", step: 2 },
      { x: 612, y: 156, w: 256, h: 86, label: "getPublicPassport()", sub: ["Public fields only — strips", "phone, address & KYC notes"], variant: "primary", step: 3 },
      { x: 926, y: 146, w: 210, h: 106, type: "diamond", label: ["Record found in", "craft_passports?"], variant: "secondary" },
      { x: 1196, y: 156, w: 196, h: 86, label: "verifyEventChain()", sub: ["SHA-256 chain link +", "HMAC timingSafeEqual()"], variant: "secondary", step: 4 },
      { x: 1432, y: 156, w: 146, h: 86, label: "Log Scan Event", sub: ["qr_scan_events", "outcome & method"], variant: "neutral", step: 5 },

      // 6 Trust Outcomes
      { x: 66, y: 356, w: 230, h: 144, label: "UNKNOWN", sub: ["Not in database registry", "Possible typo or fake tag", "Never implies authenticity", "Shows safe error + report"], variant: "accent", step: "A" },
      { x: 320, y: 356, w: 230, h: 144, label: "REVOKED", sub: ["is_revoked = true", "Deactivated by reviewer/coop", "Reason & timestamp shown", "Prior events preserved"], variant: "accentSolid", step: "B" },
      { x: 574, y: 356, w: 230, h: 144, label: "UNDER_REVIEW", sub: ["Authenticity query active", "or changes requested", "Caution advisory shown", "Awaiting reviewer decision"], variant: "accent", step: "C" },
      { x: 828, y: 356, w: 230, h: 144, label: "SELF_DECLARED", sub: ["Logged directly by workshop", "Basic origin transparency", "Not independently audited", "Baseline issued state"], variant: "neutral", step: "D" },
      { x: 1082, y: 356, w: 230, h: 144, label: "COOPERATIVE_REVIEWED", sub: ["Batch notes checked by", "cooperative desk manager", "Distinct from GI mark", "Audit event appended"], variant: "secondary", step: "E" },
      { x: 1336, y: 356, w: 238, h: 144, label: "INDEPENDENTLY_VERIFIED", sub: ["Evidence files checked by", "external reviewer (demo)", "Highest platform tier", "Not statutory GI mark"], variant: "primary", step: "F" },

      // Bottom band endpoints (directly beneath cards)
      { x: 66, y: 604, w: 468, h: 66, label: "POST /api/passports/[publicId]/report", sub: "Suspicious / duplicate hangtag flag saved in qr_scan_events (public)", variant: "accent" },
      { x: 586, y: 604, w: 468, h: 66, label: "POST /api/cooperative/verifications/[id]", sub: "COOPERATIVE → max COOPERATIVE_REVIEWED · REVIEWER/ADMIN → target tier", variant: "secondary" },
      { x: 1106, y: 604, w: 468, h: 66, label: "POST /api/passports/[publicId]/revoke", sub: "REVIEWER / COOPERATIVE / ADMIN appends REVOKED event + audit_logs", variant: "primary" },

      { x: 36, y: 716, w: 1568, h: 86, type: "note", boldFirst: true, label: ["Verification Integrity Warning vs Trust Status", "If verifyEventChain() returns intact: false (broken link, altered payload, or HMAC secret mismatch), the UI raises an explicit Integrity Warning", "even if the passport row itself exists. Database lookup success is NEVER presented as automatic proof of physical authenticity."], variant: "accent" },
    ],
    edges: [
      { pts: [[276, 199], [332, 199]], variant: "primary" },
      { pts: [[556, 199], [612, 199]], variant: "primary" },
      { pts: [[868, 199], [926, 199]], variant: "primary" },
      { pts: [[1136, 199], [1196, 199]], variant: "primary", label: "Yes" },
      { pts: [[1392, 199], [1432, 199]], variant: "primary" },

      // No -> UNKNOWN
      { pts: [[1031, 252], [1031, 286], [181, 286], [181, 356]], variant: "accent", label: "No (404)" },
      // Found -> 5 trust states
      { pts: [[1294, 242], [1294, 330], [435, 330], [435, 356]], variant: "accent" },
      { pts: [[1294, 330], [689, 330], [689, 356]], variant: "normal" },
      { pts: [[1294, 330], [943, 330], [943, 356]], variant: "normal" },
      { pts: [[1294, 330], [1197, 330], [1197, 356]], variant: "primary" },
      { pts: [[1294, 330], [1455, 330], [1455, 356]], variant: "primary" },

      // Actions (clean unobstructed connectors)
      { pts: [[181, 500], [181, 542], [300, 542], [300, 604]], variant: "accent", dashed: true },
      { pts: [[943, 500], [943, 542], [820, 542], [820, 604]], variant: "normal", dashed: true },
      { pts: [[1197, 500], [1197, 542], [1340, 542], [1340, 604]], variant: "primary", dashed: true },
    ],
    legend: [
      { kind: "box", fill: PALETTE.accentSolid, stroke: PALETTE.accent, label: "Revoked / invalid state" },
      { kind: "box", fill: PALETTE.secondary, stroke: PALETTE.primary, label: "Cooperative review tier" },
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Highest demo-verified tier" },
      { kind: "box", fill: PALETTE.white, stroke: PALETTE.connector, label: "Self-declared baseline" },
    ],
    footerNote: "Grounded in src/app/api/verify/route.ts, src/lib/provenance.ts, revoke/route.ts, and cooperative/verifications/[id]/route.ts.",
    mermaid: `flowchart TB
  Start["1. QR Scan or Manual Entry"] --> Parse["2. extractPublicId()"]
  Parse --> Fetch["3. getPublicPassport() (public fields only)"]
  Fetch --> Found{"Record found?"}
  Found -- No --> Unk["UNKNOWN (log scan + report form)"]
  Found -- Yes --> Chain["4. verifyEventChain() (SHA-256 + HMAC)"]
  Chain --> Log["5. Insert qr_scan_events"]
  Chain --> Rev["REVOKED (is_revoked=true)"]
  Chain --> Und["UNDER_REVIEW"]
  Chain --> Self["SELF_DECLARED"]
  Chain --> Coop["COOPERATIVE_REVIEWED"]
  Chain --> Ind["INDEPENDENTLY_VERIFIED (demo)"]`,
  },

  // =========================================================================
  // 04 — QR PROVENANCE SEQUENCE
  // =========================================================================
  {
    id: "04-qr-provenance-sequence",
    code: "04",
    title: "QR Provenance Verification Sequence",
    subtitle: "Message-by-message execution across browser scanner, API handler, crypto verifier & PostgreSQL",
    width: 1640,
    height: 920,
    sequences: {
      topY: 118,
      bottomY: 794,
      actors: [
        { id: "buyer", cx: 146, boxW: 158, label: "Buyer / Verifier", sub: "Mobile or desktop", variant: "neutral" },
        { id: "ui", cx: 430, boxW: 192, label: "Verify UI (/verify)", sub: "jsQR camera / input", variant: "secondary" },
        { id: "api", cx: 742, boxW: 186, label: "GET /api/verify", sub: "Route handler", variant: "primary" },
        { id: "db", cx: 1054, boxW: 186, label: "PostgreSQL", sub: "craft_passports · events", variant: "neutral" },
        { id: "crypto", cx: 1370, boxW: 204, label: "provenance.ts", sub: "Node.js crypto module", variant: "accent" },
      ],
      frames: [
        { x: 650, y: 396, w: 840, h: 120, kind: "ALT", label: "UNKNOWN identifier (record not found)", variant: "accent", dashed: true },
        { x: 650, y: 530, w: 840, h: 200, kind: "ALT", label: "Record found — recompute full hash chain", variant: "primary" },
      ],
      activations: [
        { actor: "ui", y1: 208, y2: 760 },
        { actor: "api", y1: 258, y2: 750 },
        { actor: "db", y1: 304, y2: 374 },
        { actor: "crypto", y1: 582, y2: 642 },
      ],
      messages: [
        { from: "buyer", to: "ui", y: 214, step: 1, label: "Open /verify, scan QR tag or enter ID", variant: "primary" },
        { from: "ui", to: "ui", y: 230, label: "jsQR decode frame → URL or ID" },
        { from: "ui", to: "api", y: 274, step: 2, label: "GET /api/verify?code=...&method=CAMERA|MANUAL", variant: "primary" },
        { from: "api", to: "api", y: 294, label: "extractPublicId() → UPPERCASE" },
        { from: "api", to: "db", y: 344, step: 3, label: "SELECT public projection (no phone/address/KYC)" },
        { from: "db", to: "api", y: 376, label: "passport row + ordered provenance_events[]", dashed: true },

        // Alt 1
        { from: "api", to: "db", y: 446, step: 4, label: "INSERT qr_scan_events (outcome='UNKNOWN')", variant: "accent" },
        { from: "api", to: "ui", y: 486, label: "{ found:false, outcome:'UNKNOWN' }", dashed: true, variant: "accent" },

        // Alt 2
        { from: "api", to: "crypto", y: 586, step: 5, label: "verifyEventChain(publicId, events)", variant: "primary" },
        { from: "crypto", to: "crypto", y: 602, label: "SHA-256 link + HMAC timingSafeEqual" },
        { from: "crypto", to: "api", y: 642, label: "{ intact, checkedCount, headHash }", dashed: true, variant: "primary" },
        { from: "api", to: "db", y: 678, step: 6, label: "INSERT qr_scan_events (VALID_* | REVOKED | UNDER_REVIEW)" },
        { from: "api", to: "ui", y: 714, step: 7, label: "{ found:true, passport, integrity, eventCount }", dashed: true, variant: "primary" },

        { from: "ui", to: "buyer", y: 758, step: 8, label: "Render trust badge, timeline & integrity status", variant: "primary" },
      ],
    },
    legend: [
      { kind: "line", color: PALETTE.primary, label: "Primary synchronous call" },
      { kind: "line", color: PALETTE.connector, dashed: true, label: "Return response" },
      { kind: "line", color: PALETTE.accent, label: "Unknown / error branch" },
    ],
    footerNote: "Public scan responses never include artisan personal phone numbers, home addresses, or KYC documents. Optional POST .../report logs suspicious tags.",
    mermaid: `sequenceDiagram
  actor Buyer
  participant UI as Verify UI (/verify)
  participant API as GET /api/verify
  participant DB as PostgreSQL
  participant Crypto as provenance.ts (SHA-256 + HMAC)

  Buyer->>UI: 1. Scan QR or enter ID
  UI->>UI: jsQR decode frame
  UI->>API: 2. GET /api/verify?code=...&method=...
  API->>API: extractPublicId()
  API->>DB: 3. SELECT public projection + events
  DB-->>API: passport row or null
  alt Not found
    API->>DB: 4. INSERT qr_scan_events (UNKNOWN)
    API-->>UI: found=false, outcome=UNKNOWN
  else Found
    API->>Crypto: 5. verifyEventChain(publicId, events)
    Crypto-->>API: intact, checkedCount, headHash
    API->>DB: 6. INSERT qr_scan_events (outcome)
    API-->>UI: 7. found=true, passport, integrity
  end
  UI->>Buyer: 8. Render trust badge & provenance ledger`,
  },

  // =========================================================================
  // 05 — ARTISAN ONBOARDING & LISTING WORKFLOW
  // =========================================================================
  {
    id: "05-artisan-onboarding",
    code: "05",
    title: "Artisan Onboarding & Listing Workflow",
    subtitle: "Mobile Hindi/English journey from entry and capacity setup to self-declared Craft Passport & QR label",
    width: 1640,
    height: 820,
    zones: [
      { x: 36, y: 112, w: 1568, h: 132, label: "Lane 1 — Artisan (Mobile Hindi / English)", variant: "zoneSage" },
      { x: 36, y: 264, w: 1568, h: 132, label: "Lane 2 — Next.js UI & Optional Gemini Assistant", variant: "zoneNeutral" },
      { x: 36, y: 416, w: 1568, h: 136, label: "Lane 3 — API Validation, Authorization & Storage", variant: "zoneSage" },
      { x: 36, y: 572, w: 1568, h: 148, label: "Lane 4 — PostgreSQL Persistence & QR Issuance", variant: "zoneNeutral" },
    ],
    nodes: [
      // Lane 1
      { x: 70, y: 154, w: 204, h: 72, label: "Open /register or /demo", sub: "Select हिन्दी (default demo)", variant: "primary", step: 1 },
      { x: 332, y: 154, w: 206, h: 72, label: "Set Weekly Capacity", sub: "Units/wk & buffer days", variant: "neutral", step: 2 },
      { x: 596, y: 154, w: 222, h: 72, label: "Enter Note & Photo", sub: "Short Hindi craft note", variant: "neutral", step: 3 },
      { x: 1094, y: 154, w: 214, h: 72, label: "Review & Edit Fields", sub: "Artisan approves price/stock", variant: "secondary", step: 6 },
      { x: 1358, y: 154, w: 214, h: 72, label: "Print QR Hangtag", sub: "SVG / PNG from /passports", variant: "primary", step: 9 },

      // Lane 2
      { x: 596, y: 306, w: 222, h: 72, label: "POST /api/ai/listing-assistant", sub: "Optional structured draft", variant: "accent", step: 4 },
      { x: 856, y: 298, w: 186, h: 86, type: "diamond", label: ["Gemini key &", "model set?"], variant: "accent" },
      { x: 1094, y: 306, w: 214, h: 72, label: "Manual Form Fallback", sub: "Zero blocking if AI off", variant: "neutral", step: 5 },

      // Lane 3
      { x: 332, y: 460, w: 206, h: 74, label: "POST /api/artisan/capacity", sub: "Workshop ownership check", variant: "neutral" },
      { x: 596, y: 460, w: 222, h: 74, label: "POST /api/artisan/upload", sub: "JPEG/PNG/WebP ≤5 MB + SHA256", variant: "neutral" },
      { x: 1094, y: 460, w: 244, h: 74, label: "POST /api/artisan/products", sub: "Zod + canManageWorkshop()", variant: "primary", step: 7 },

      // Lane 4
      { x: 332, y: 616, w: 206, h: 80, type: "db", label: "workshop_capacity", sub: "Upsert weekly slot", variant: "secondary" },
      { x: 596, y: 616, w: 222, h: 80, label: "Object Storage", sub: "Blob or ./public/uploads", variant: "neutral" },
      { x: 1094, y: 616, w: 244, h: 82, type: "db", label: "Atomic DB Transaction", sub: ["products · product_instances", "craft_passports (SELF_DECLARED)", "genesis provenance_event"], variant: "primary", step: 8 },
      { x: 1378, y: 616, w: 194, h: 82, label: "GET .../qr?format=svg|png", sub: "qrcode URL → /passport/ID", variant: "secondary" },
    ],
    edges: [
      { pts: [[274, 190], [332, 190]], variant: "primary" },
      { pts: [[538, 190], [596, 190]], variant: "primary" },
      { pts: [[435, 226], [435, 460]], variant: "normal" },
      { pts: [[435, 534], [435, 616]], variant: "normal" },

      { pts: [[707, 226], [707, 306]], variant: "accent" },
      { pts: [[640, 226], [640, 286], [568, 286], [568, 497], [596, 497]], variant: "normal" },
      { pts: [[707, 534], [707, 616]], variant: "normal" },

      { pts: [[818, 342], [856, 342]], variant: "accent" },
      { pts: [[1042, 342], [1094, 342]], variant: "normal", label: "No" },
      { pts: [[949, 298], [949, 190], [1094, 190]], variant: "primary", label: "Yes (JSON)" },
      { pts: [[1201, 306], [1201, 226]], variant: "normal" },

      { pts: [[1201, 226], [1258, 226], [1258, 460]], variant: "primary" },
      { pts: [[1216, 534], [1216, 616]], variant: "primary" },
      { pts: [[1338, 657], [1378, 657]], variant: "primary" },
      { pts: [[1475, 616], [1475, 226]], variant: "primary" },
    ],
    legend: [
      { kind: "box", fill: PALETTE.primary, stroke: PALETTE.primary, label: "Primary flow / DB tx" },
      { kind: "box", fill: PALETTE.accentSoft, stroke: PALETTE.accent, label: "Optional Gemini assist" },
      { kind: "box", fill: PALETTE.white, stroke: PALETTE.connector, label: "Fallback / supporting step" },
    ],
    footerNote: "Artisan must manually review all AI-suggested fields before publication. Gemini is instructed never to invent GI status, purity, or awards.",
    mermaid: `flowchart TB
  subgraph Artisan["Artisan (Mobile Hindi / EN)"]
    S1["1. Register or /demo (Hindi)"]
    S2["2. Set weekly capacity"]
    S3["3. Enter Hindi note + photo"]
    S6["6. Review & approve fields"]
    S9["9. Download printable QR"]
  end
  subgraph UI["UI / Optional Gemini"]
    S4["4. POST /api/ai/listing-assistant"]
    D{"Gemini configured?"}
    S5["5. Manual form fallback"]
  end
  subgraph API["API & Storage"]
    CapAPI["POST /api/artisan/capacity"]
    UpAPI["POST /api/artisan/upload"]
    ProdAPI["7. POST /api/artisan/products"]
  end
  subgraph DB["PostgreSQL & QR"]
    CapDB[("workshop_capacity")]
    Obj["Blob / ./public/uploads"]
    ProdDB[("8. Tx: products, instances, craft_passports")]
    QR["GET .../qr (SVG/PNG)"]
  end
  S1 --> S2 --> S3
  S2 --> CapAPI --> CapDB
  S3 --> UpAPI --> Obj
  S3 --> S4 --> D
  D -- Yes --> S6
  D -- No --> S5 --> S6
  S6 --> ProdAPI --> ProdDB --> QR --> S9`,
  },
];
