import {
  pgTable,
  pgEnum,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const roleCodeEnum = pgEnum("role_code", [
  "BUYER",
  "ARTISAN",
  "COOPERATIVE",
  "REVIEWER",
  "ADMIN",
]);

export const trustStatusEnum = pgEnum("trust_status", [
  "SELF_DECLARED",
  "COOPERATIVE_REVIEWED",
  "INDEPENDENTLY_VERIFIED",
  "UNDER_REVIEW",
  "REVOKED",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "DRAFT",
  "REQUESTED",
  "UNDER_REVIEW",
  "QUOTED",
  "ACCEPTED",
  "IN_PRODUCTION",
  "QUALITY_CHECK",
  "PACKED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
  "DISPUTED",
]);

export const wholesaleStatusEnum = pgEnum("wholesale_status", [
  "OPEN",
  "ALLOCATED",
  "PARTIAL_SHORTFALL",
  "QUOTED",
  "ACCEPTED",
  "IN_FULFILMENT",
  "COMPLETED",
  "CANCELLED",
]);

export const allocationStatusEnum = pgEnum("allocation_status", [
  "PROPOSED",
  "PENDING_ACCEPTANCE",
  "ACCEPTED",
  "COUNTERED",
  "DECLINED",
  "IN_PRODUCTION",
  "QUALITY_CHECK",
  "COMPLETED",
  "CANCELLED",
]);

export const verificationStatusEnum = pgEnum("verification_status", [
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "CHANGES_REQUESTED",
  "REJECTED",
]);

export const scanOutcomeEnum = pgEnum("scan_outcome", [
  "VALID_SELF_DECLARED",
  "VALID_REVIEWED",
  "VALID_VERIFIED",
  "UNDER_REVIEW",
  "REVOKED",
  "UNKNOWN",
  "FLAGGED_SUSPICIOUS",
]);

// ---------------------------------------------------------------------------
// Identity, Roles & Profiles
// ---------------------------------------------------------------------------

export const roles = pgTable("roles", {
  code: roleCodeEnum("code").primaryKey(),
  labelEn: text("label_en").notNull(),
  labelHi: text("label_hi").notNull(),
  description: text("description").notNull(),
});

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash"),
    role: roleCodeEnum("role").notNull().default("BUYER").references(() => roles.code),
    isDemoAccount: boolean("is_demo_account").notNull().default(false),
    preferredLocale: text("preferred_locale").notNull().default("en"),
    preferredCurrency: text("preferred_currency").notNull().default("INR"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)]
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    type: text("type").notNull().default("credentials"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("accounts_provider_idx").on(t.provider, t.providerAccountId)]
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("sessions_token_hash_idx").on(t.tokenHash)]
);

/**
 * Private profile fields — never returned on public craft passport or verification routes.
 */
export const profiles = pgTable("profiles", {
  userId: text("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  companyName: text("company_name"),
  country: text("country").notNull().default("India"),
  city: text("city"),
  phonePrivate: text("phone_private"),
  addressPrivate: text("address_private"),
  postalCode: text("postal_code"),
  bioEn: text("bio_en"),
  bioHi: text("bio_hi"),
  kycNoteInternal: text("kyc_note_internal"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Geography, Crafts, Workshops & Artisans
// ---------------------------------------------------------------------------

export const districts = pgTable(
  "districts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    nameEn: text("name_en").notNull(),
    nameHi: text("name_hi").notNull(),
    region: text("region").notNull(), // e.g., Awadh, Purvanchal, Rohilkhand, Braj, Doab
    odopProductEn: text("odop_product_en").notNull(),
    odopProductHi: text("odop_product_hi").notNull(),
    giReferenceNote: text("gi_reference_note"),
    giRegistered: boolean("gi_registered").notNull().default(false),
    summaryEn: text("summary_en").notNull(),
    summaryHi: text("summary_hi").notNull(),
    heritageContextEn: text("heritage_context_en").notNull(),
    heroImage: text("hero_image").notNull(),
    imageIsIllustrative: boolean("image_is_illustrative").notNull().default(true),
    latitude: text("latitude").notNull(),
    longitude: text("longitude").notNull(),
    isPrimaryFocus: boolean("is_primary_focus").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("districts_slug_idx").on(t.slug)]
);

export const crafts = pgTable(
  "crafts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    districtId: text("district_id").notNull().references(() => districts.id),
    nameEn: text("name_en").notNull(),
    nameHi: text("name_hi").notNull(),
    category: text("category").notNull(),
    descriptionEn: text("description_en").notNull(),
    descriptionHi: text("description_hi").notNull(),
    materialsSummary: text("materials_summary").notNull(),
    techniquesSummary: text("techniques_summary").notNull(),
    typicalLeadDays: integer("typical_lead_days").notNull().default(7),
  },
  (t) => [uniqueIndex("crafts_slug_idx").on(t.slug)]
);

export const workshops = pgTable(
  "workshops",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    nameEn: text("name_en").notNull(),
    nameHi: text("name_hi").notNull(),
    districtId: text("district_id").notNull().references(() => districts.id),
    craftId: text("craft_id").notNull().references(() => crafts.id),
    localityPublic: text("locality_public").notNull(), // e.g., Chowk, Lucknow — never street number
    addressPrivate: text("address_private"), // internal only
    managerUserId: text("manager_user_id").references(() => users.id),
    storyEn: text("story_en").notNull(),
    storyHi: text("story_hi").notNull(),
    weeklyCapacityUnits: integer("weekly_capacity_units").notNull().default(6),
    finishingBufferDays: integer("finishing_buffer_days").notNull().default(2),
    qualityTier: text("quality_tier").notNull().default("Premium"), // Standard | Premium | Heirloom
    supportedMaterials: jsonb("supported_materials").$type<string[]>().notNull().default([]),
    defaultWholesaleUnitPricePaise: integer("default_wholesale_unit_price_paise").notNull().default(210000),
    isCooperativeMember: boolean("is_cooperative_member").notNull().default(true),
    trustStatus: trustStatusEnum("trust_status").notNull().default("SELF_DECLARED"),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("workshops_slug_idx").on(t.slug),
    check("workshops_weekly_cap_nonneg", sql`${t.weeklyCapacityUnits} >= 0`),
    check("workshops_buffer_nonneg", sql`${t.finishingBufferDays} >= 0`),
  ]
);

export const workshopMembers = pgTable(
  "workshop_members",
  {
    id: text("id").primaryKey(),
    workshopId: text("workshop_id").notNull().references(() => workshops.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    roleTitle: text("role_title").notNull().default("Artisan"),
    isLead: boolean("is_lead").notNull().default(false),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("workshop_members_unique_idx").on(t.workshopId, t.userId)]
);

export const artisans = pgTable(
  "artisans",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    userId: text("user_id").references(() => users.id),
    workshopId: text("workshop_id").notNull().references(() => workshops.id),
    districtId: text("district_id").notNull().references(() => districts.id),
    craftId: text("craft_id").notNull().references(() => crafts.id),
    publicName: text("public_name").notNull(),
    publicNameHi: text("public_name_hi").notNull(),
    publicDisplayConsent: boolean("public_display_consent").notNull().default(true),
    specialityEn: text("speciality_en").notNull(),
    specialityHi: text("speciality_hi").notNull(),
    yearsOfPractice: integer("years_of_practice").notNull().default(8),
    bioEn: text("bio_en").notNull(),
    bioHi: text("bio_hi").notNull(),
    portraitImage: text("portrait_image"),
    imageIsIllustrative: boolean("image_is_illustrative").notNull().default(true),
    languages: jsonb("languages").$type<string[]>().notNull().default(["Hindi"]),
    isFeatured: boolean("is_featured").notNull().default(false),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("artisans_slug_idx").on(t.slug)]
);

// ---------------------------------------------------------------------------
// Catalogue: Products, Images, Variants & Individual Instances
// ---------------------------------------------------------------------------

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    sku: text("sku").notNull(),
    nameEn: text("name_en").notNull(),
    nameHi: text("name_hi").notNull(),
    artisanId: text("artisan_id").notNull().references(() => artisans.id),
    workshopId: text("workshop_id").notNull().references(() => workshops.id),
    districtId: text("district_id").notNull().references(() => districts.id),
    craftId: text("craft_id").notNull().references(() => crafts.id),
    category: text("category").notNull(),
    materials: text("materials").notNull(),
    primaryMaterial: text("primary_material").notNull(), // Cotton | Silk | Georgette | Brass | Wool | Glass | Oil | Wood | Clay
    dimensions: text("dimensions").notNull(),
    weightGrams: integer("weight_grams").notNull().default(280),
    retailPricePaise: integer("retail_price_paise").notNull(),
    wholesalePricePaise: integer("wholesale_price_paise").notNull(),
    moq: integer("moq").notNull().default(10),
    wholesaleAvailable: boolean("wholesale_available").notNull().default(true),
    leadTimeDays: integer("lead_time_days").notNull().default(7),
    stockQty: integer("stock_qty").notNull().default(0),
    careInstructionsEn: text("care_instructions_en").notNull(),
    careInstructionsHi: text("care_instructions_hi").notNull(),
    storyEn: text("story_en").notNull(),
    storyHi: text("story_hi").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    evidenceStatus: trustStatusEnum("evidence_status").notNull().default("SELF_DECLARED"),
    primaryPassportPublicId: text("primary_passport_public_id"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(true),
    isDeleted: boolean("is_deleted").notNull().default(false),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("products_slug_idx").on(t.slug),
    uniqueIndex("products_sku_idx").on(t.sku),
    index("products_district_idx").on(t.districtId),
    index("products_craft_idx").on(t.craftId),
    index("products_workshop_idx").on(t.workshopId),
    check("products_retail_pos", sql`${t.retailPricePaise} > 0`),
    check("products_wholesale_pos", sql`${t.wholesalePricePaise} > 0`),
    check("products_stock_nonneg", sql`${t.stockQty} >= 0`),
    check("products_moq_pos", sql`${t.moq} >= 1`),
  ]
);

export const productImages = pgTable(
  "product_images",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    altEn: text("alt_en").notNull(),
    altHi: text("alt_hi"),
    isPrimary: boolean("is_primary").notNull().default(false),
    isIllustrative: boolean("is_illustrative").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("product_images_product_idx").on(t.productId)]
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    label: text("label").notNull(), // e.g., "S", "M", "L", "Ivory / 2.5m"
    skuSuffix: text("sku_suffix").notNull(),
    priceDeltaPaise: integer("price_delta_paise").notNull().default(0),
    stockQty: integer("stock_qty").notNull().default(0),
  },
  (t) => [
    uniqueIndex("product_variants_unique_idx").on(t.productId, t.skuSuffix),
    check("variants_stock_nonneg", sql`${t.stockQty} >= 0`),
  ]
);

// ---------------------------------------------------------------------------
// Core Innovation A: Craft Passport & Append-Only Provenance
// ---------------------------------------------------------------------------

export const productInstances = pgTable(
  "product_instances",
  {
    id: text("id").primaryKey(),
    publicSerial: text("public_serial").notNull(), // e.g., LKO-CHK-2026-0042
    productId: text("product_id").notNull().references(() => products.id),
    workshopId: text("workshop_id").notNull().references(() => workshops.id),
    artisanId: text("artisan_id").notNull().references(() => artisans.id),
    batchCode: text("batch_code").notNull(),
    manufacturedOn: date("manufactured_on").notNull(),
    status: text("status").notNull().default("ACTIVE"), // ACTIVE | SOLD | REVOKED
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("product_instances_serial_idx").on(t.publicSerial)]
);

export const craftPassports = pgTable(
  "craft_passports",
  {
    id: text("id").primaryKey(),
    publicId: text("public_id").notNull(), // e.g., LKO-CHK-2026-0042
    instanceId: text("instance_id").notNull().references(() => productInstances.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull().references(() => products.id),
    workshopId: text("workshop_id").notNull().references(() => workshops.id),
    artisanId: text("artisan_id").notNull().references(() => artisans.id),
    districtId: text("district_id").notNull().references(() => districts.id),
    craftNameSnapshot: text("craft_name_snapshot").notNull(),
    districtNameSnapshot: text("district_name_snapshot").notNull(),
    makerPublicNameSnapshot: text("maker_public_name_snapshot").notNull(),
    materialSnapshot: text("material_snapshot").notNull(),
    productionDate: date("production_date").notNull(),
    trustStatus: trustStatusEnum("trust_status").notNull().default("SELF_DECLARED"),
    issuerName: text("issuer_name").notNull(),
    issuerType: text("issuer_type").notNull().default("WORKSHOP"), // WORKSHOP | COOPERATIVE | INDEPENDENT_REVIEWER
    isRevoked: boolean("is_revoked").notNull().default(false),
    revokedReason: text("revoked_reason"),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    revokedByUserId: text("revoked_by_user_id").references(() => users.id),
    currentChainHash: text("current_chain_hash").notNull(),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("craft_passports_public_id_idx").on(t.publicId),
    index("craft_passports_product_idx").on(t.productId),
    index("craft_passports_trust_idx").on(t.trustStatus),
  ]
);

/**
 * Append-only provenance event log. Never mutated in-place at the application layer;
 * corrections append a new row referencing `supersedesEventId`.
 */
export const provenanceEvents = pgTable(
  "provenance_events",
  {
    id: text("id").primaryKey(),
    passportId: text("passport_id").notNull().references(() => craftPassports.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    eventType: text("event_type").notNull(), // FABRIC_RECEIVED | BLOCK_PRINTED | EMBROIDERY_DONE | WASH_FINISH | QUALITY_CHECK | WORKSHOP_VERIFIED | PACKED | DISPATCHED | CORRECTION | REVOKED | STATUS_CHANGE
    titleEn: text("title_en").notNull(),
    titleHi: text("title_hi").notNull(),
    notes: text("notes").notNull(),
    locationPublic: text("location_public").notNull(),
    issuerUserId: text("issuer_user_id").references(() => users.id),
    issuerLabel: text("issuer_label").notNull(),
    evidenceReference: text("evidence_reference"),
    supersedesEventId: text("supersedes_event_id"),
    prevEventHash: text("prev_event_hash").notNull(),
    eventHash: text("event_hash").notNull(),
    hmacSignature: text("hmac_signature").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("provenance_events_passport_seq_idx").on(t.passportId, t.seq),
    index("provenance_events_passport_idx").on(t.passportId),
  ]
);

export const evidenceFiles = pgTable("evidence_files", {
  id: text("id").primaryKey(),
  passportId: text("passport_id").references(() => craftPassports.id, { onDelete: "cascade" }),
  provenanceEventId: text("provenance_event_id").references(() => provenanceEvents.id, { onDelete: "set null" }),
  fileUrl: text("file_url").notNull(),
  fileType: text("file_type").notNull(),
  caption: text("caption").notNull(),
  sha256Digest: text("sha256_digest").notNull(),
  uploadedByUserId: text("uploaded_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verificationRequests = pgTable(
  "verification_requests",
  {
    id: text("id").primaryKey(),
    passportId: text("passport_id").notNull().references(() => craftPassports.id, { onDelete: "cascade" }),
    workshopId: text("workshop_id").notNull().references(() => workshops.id),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => users.id),
    reviewerUserId: text("reviewer_user_id").references(() => users.id),
    targetTrustStatus: trustStatusEnum("target_trust_status").notNull().default("COOPERATIVE_REVIEWED"),
    status: verificationStatusEnum("status").notNull().default("PENDING"),
    submissionNotes: text("submission_notes").notNull(),
    reviewerNotes: text("reviewer_notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("verification_requests_status_idx").on(t.status)]
);

export const qrScanEvents = pgTable(
  "qr_scan_events",
  {
    id: text("id").primaryKey(),
    queriedPublicId: text("queried_public_id").notNull(),
    passportId: text("passport_id").references(() => craftPassports.id, { onDelete: "set null" }),
    method: text("method").notNull().default("MANUAL"), // CAMERA | MANUAL | DIRECT_LINK
    outcome: scanOutcomeEnum("outcome").notNull(),
    isSuspiciousReport: boolean("is_suspicious_report").notNull().default(false),
    reportReason: text("report_reason"),
    reporterEmail: text("reporter_email"),
    userAgentSummary: text("user_agent_summary"),
    scannedAt: timestamp("scanned_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("qr_scan_events_passport_idx").on(t.passportId)]
);

// ---------------------------------------------------------------------------
// Core Innovation B: Wholesale Requests, Capacity & Quotes
// ---------------------------------------------------------------------------

export const workshopCapacity = pgTable(
  "workshop_capacity",
  {
    id: text("id").primaryKey(),
    workshopId: text("workshop_id").notNull().references(() => workshops.id, { onDelete: "cascade" }),
    weekStart: date("week_start").notNull(), // Monday ISO date
    totalUnits: integer("total_units").notNull(),
    committedUnits: integer("committed_units").notNull().default(0),
    bufferDays: integer("buffer_days").notNull().default(2),
    notes: text("notes"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("workshop_capacity_unique_idx").on(t.workshopId, t.weekStart),
    check("workshop_capacity_total_nonneg", sql`${t.totalUnits} >= 0`),
    check("workshop_capacity_committed_nonneg", sql`${t.committedUnits} >= 0`),
  ]
);

export const wholesaleRequests = pgTable(
  "wholesale_requests",
  {
    id: text("id").primaryKey(),
    requestCode: text("request_code").notNull(),
    buyerUserId: text("buyer_user_id").notNull().references(() => users.id),
    buyerOrganisation: text("buyer_organisation").notNull(),
    destinationCountry: text("destination_country").notNull(),
    destinationCity: text("destination_city").notNull(),
    productId: text("product_id").references(() => products.id),
    craftId: text("craft_id").notNull().references(() => crafts.id),
    districtId: text("district_id").notNull().references(() => districts.id),
    title: text("title").notNull(),
    quantity: integer("quantity").notNull(),
    requiredMaterial: text("required_material").notNull(),
    requiredQualityTier: text("required_quality_tier").notNull().default("Premium"),
    maxUnitBudgetPaise: integer("max_unit_budget_paise").notNull(),
    deliveryWindowDays: integer("delivery_window_days").notNull().default(30),
    requestedByDate: date("requested_by_date").notNull(),
    naturalLanguageSource: text("natural_language_source"),
    aiInterpretationSummary: jsonb("ai_interpretation_summary").$type<Record<string, unknown>>(),
    notes: text("notes"),
    status: wholesaleStatusEnum("status").notNull().default("OPEN"),
    shortfallUnits: integer("shortfall_units").notNull().default(0),
    earliestFeasibleDate: date("earliest_feasible_date"),
    allocationExplanation: text("allocation_explanation"),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("wholesale_requests_code_idx").on(t.requestCode),
    index("wholesale_requests_buyer_idx").on(t.buyerUserId),
    check("wholesale_qty_pos", sql`${t.quantity} > 0`),
    check("wholesale_budget_pos", sql`${t.maxUnitBudgetPaise} > 0`),
  ]
);

export const quotes = pgTable(
  "quotes",
  {
    id: text("id").primaryKey(),
    quoteCode: text("quote_code").notNull(),
    wholesaleRequestId: text("wholesale_request_id").notNull().references(() => wholesaleRequests.id, { onDelete: "cascade" }),
    buyerUserId: text("buyer_user_id").notNull().references(() => users.id),
    status: text("status").notNull().default("DRAFT"), // DRAFT | SENT | ACCEPTED | REJECTED | EXPIRED
    merchandiseSubtotalPaise: bigint("merchandise_subtotal_paise", { mode: "number" }).notNull(),
    estimatedShippingPaise: bigint("estimated_shipping_paise", { mode: "number" }).notNull().default(0),
    estimatedDutiesTaxPaise: bigint("estimated_duties_tax_paise", { mode: "number" }).notNull().default(0),
    currencyDisplay: text("currency_display").notNull().default("INR"),
    validUntil: date("valid_until").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("quotes_code_idx").on(t.quoteCode)]
);

export const quoteItems = pgTable("quote_items", {
  id: text("id").primaryKey(),
  quoteId: text("quote_id").notNull().references(() => quotes.id, { onDelete: "cascade" }),
  workshopId: text("workshop_id").notNull().references(() => workshops.id),
  quantity: integer("quantity").notNull(),
  unitPricePaise: integer("unit_price_paise").notNull(),
  estimatedCompletionDate: date("estimated_completion_date").notNull(),
  lineTotalPaise: bigint("line_total_paise", { mode: "number" }).notNull(),
});

// ---------------------------------------------------------------------------
// Orders, Distributed Allocations, Capacity Reservations & Supply Chain
// ---------------------------------------------------------------------------

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    buyerUserId: text("buyer_user_id").notNull().references(() => users.id),
    wholesaleRequestId: text("wholesale_request_id").references(() => wholesaleRequests.id),
    quoteId: text("quote_id").references(() => quotes.id),
    orderType: text("order_type").notNull().default("RETAIL"), // RETAIL | WHOLESALE
    status: orderStatusEnum("status").notNull().default("REQUESTED"),
    destinationCountry: text("destination_country").notNull().default("India"),
    destinationCity: text("destination_city").notNull().default("Lucknow"),
    shippingAddressSummary: text("shipping_address_summary").notNull(),
    currencyDisplay: text("currency_display").notNull().default("INR"),
    merchandiseSubtotalPaise: bigint("merchandise_subtotal_paise", { mode: "number" }).notNull(),
    estimatedShippingPaise: bigint("estimated_shipping_paise", { mode: "number" }).notNull().default(0),
    estimatedTaxDutiesPaise: bigint("estimated_tax_duties_paise", { mode: "number" }).notNull().default(0),
    totalPayablePaise: bigint("total_payable_paise", { mode: "number" }).notNull(),
    estimatedDispatchDate: date("estimated_dispatch_date"),
    exportEnquiryFlag: boolean("export_enquiry_flag").notNull().default(false),
    notes: text("notes"),
    isSimulatedPayment: boolean("is_simulated_payment").notNull().default(true),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("orders_number_idx").on(t.orderNumber),
    index("orders_buyer_idx").on(t.buyerUserId),
    index("orders_status_idx").on(t.status),
  ]
);

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull().references(() => products.id),
  variantLabel: text("variant_label"),
  titleSnapshot: text("title_snapshot").notNull(),
  quantity: integer("quantity").notNull(),
  unitPricePaise: integer("unit_price_paise").notNull(),
  lineTotalPaise: bigint("line_total_paise", { mode: "number" }).notNull(),
});

export const orderAllocations = pgTable(
  "order_allocations",
  {
    id: text("id").primaryKey(),
    wholesaleRequestId: text("wholesale_request_id").references(() => wholesaleRequests.id, { onDelete: "cascade" }),
    orderId: text("order_id").references(() => orders.id, { onDelete: "set null" }),
    workshopId: text("workshop_id").notNull().references(() => workshops.id),
    allocatedUnits: integer("allocated_units").notNull(),
    completedUnits: integer("completed_units").notNull().default(0),
    qualityReviewUnits: integer("quality_review_units").notNull().default(0),
    inProductionUnits: integer("in_production_units").notNull().default(0),
    unitPricePaise: integer("unit_price_paise").notNull(),
    counterOfferPricePaise: integer("counter_offer_price_paise"),
    counterOfferNotes: text("counter_offer_notes"),
    estimatedCompletionDate: date("estimated_completion_date").notNull(),
    windowStartDate: date("window_start_date").notNull(),
    windowEndDate: date("window_end_date").notNull(),
    status: allocationStatusEnum("status").notNull().default("PROPOSED"),
    respondedByUserId: text("responded_by_user_id").references(() => users.id),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("order_allocations_request_idx").on(t.wholesaleRequestId),
    index("order_allocations_workshop_idx").on(t.workshopId),
    index("order_allocations_order_idx").on(t.orderId),
    check("alloc_units_pos", sql`${t.allocatedUnits} > 0`),
    check("alloc_completed_nonneg", sql`${t.completedUnits} >= 0`),
  ]
);

export const capacityReservations = pgTable(
  "capacity_reservations",
  {
    id: text("id").primaryKey(),
    allocationId: text("allocation_id").notNull().references(() => orderAllocations.id, { onDelete: "cascade" }),
    workshopId: text("workshop_id").notNull().references(() => workshops.id),
    weekStart: date("week_start").notNull(),
    reservedUnits: integer("reserved_units").notNull(),
    status: text("status").notNull().default("ACTIVE"), // ACTIVE | RELEASED
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    releasedAt: timestamp("released_at", { withTimezone: true }),
  },
  (t) => [
    index("cap_res_workshop_week_idx").on(t.workshopId, t.weekStart),
    index("cap_res_alloc_idx").on(t.allocationId),
    check("cap_res_pos", sql`${t.reservedUnits} > 0`),
  ]
);

export const productionUpdates = pgTable(
  "production_updates",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    allocationId: text("allocation_id").references(() => orderAllocations.id, { onDelete: "set null" }),
    actorUserId: text("actor_user_id").notNull().references(() => users.id),
    previousStage: orderStatusEnum("previous_stage"),
    newStage: orderStatusEnum("new_stage").notNull(),
    unitsCompletedDelta: integer("units_completed_delta").notNull().default(0),
    notes: text("notes").notNull(),
    evidenceUrl: text("evidence_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("production_updates_order_idx").on(t.orderId)]
);

export const payments = pgTable("payments", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  amountPaise: bigint("amount_paise", { mode: "number" }).notNull(),
  currency: text("currency").notNull().default("INR"),
  status: text("status").notNull().default("SIMULATED_CAPTURED"), // SIMULATED_CAPTURED | PENDING | REFUNDED
  provider: text("provider").notNull().default("DEMO_LEDGER"),
  referenceCode: text("reference_code").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shipments = pgTable("shipments", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  carrier: text("carrier").notNull(),
  trackingNumber: text("tracking_number"),
  incoterm: text("incoterm").notNull().default("DAP"), // Domestic | DAP | FOB
  originCity: text("origin_city").notNull().default("Lucknow, IN"),
  destinationCity: text("destination_city").notNull(),
  destinationCountry: text("destination_country").notNull(),
  status: text("status").notNull().default("PREPARING"),
  dispatchedAt: timestamp("dispatched_at", { withTimezone: true }),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Buyer Bag, Saved, Notifications & Audit
// ---------------------------------------------------------------------------

export const wishlists = pgTable(
  "wishlists",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("wishlists_unique_idx").on(t.userId, t.productId)]
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    variantLabel: text("variant_label"),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("cart_items_unique_idx").on(t.userId, t.productId),
    check("cart_qty_pos", sql`${t.quantity} > 0`),
  ]
);

export const notifications = pgTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    titleEn: text("title_en").notNull(),
    titleHi: text("title_hi"),
    bodyEn: text("body_en").notNull(),
    href: text("href"),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("notifications_user_idx").on(t.userId)]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorUserId: text("actor_user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_logs_entity_idx").on(t.entityType, t.entityId)]
);
