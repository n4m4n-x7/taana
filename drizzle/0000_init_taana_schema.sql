CREATE TYPE "public"."allocation_status" AS ENUM('PROPOSED', 'PENDING_ACCEPTANCE', 'ACCEPTED', 'COUNTERED', 'DECLINED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'COMPLETED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('DRAFT', 'REQUESTED', 'UNDER_REVIEW', 'QUOTED', 'ACCEPTED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'DISPUTED');--> statement-breakpoint
CREATE TYPE "public"."role_code" AS ENUM('BUYER', 'ARTISAN', 'COOPERATIVE', 'REVIEWER', 'ADMIN');--> statement-breakpoint
CREATE TYPE "public"."scan_outcome" AS ENUM('VALID_SELF_DECLARED', 'VALID_REVIEWED', 'VALID_VERIFIED', 'UNDER_REVIEW', 'REVOKED', 'UNKNOWN', 'FLAGGED_SUSPICIOUS');--> statement-breakpoint
CREATE TYPE "public"."trust_status" AS ENUM('SELF_DECLARED', 'COOPERATIVE_REVIEWED', 'INDEPENDENTLY_VERIFIED', 'UNDER_REVIEW', 'REVOKED');--> statement-breakpoint
CREATE TYPE "public"."verification_status" AS ENUM('PENDING', 'UNDER_REVIEW', 'APPROVED', 'CHANGES_REQUESTED', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."wholesale_status" AS ENUM('OPEN', 'ALLOCATED', 'PARTIAL_SHORTFALL', 'QUOTED', 'ACCEPTED', 'IN_FULFILMENT', 'COMPLETED', 'CANCELLED');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"provider" text NOT NULL,
	"provider_account_id" text NOT NULL,
	"type" text DEFAULT 'credentials' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "artisans" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"user_id" text,
	"workshop_id" text NOT NULL,
	"district_id" text NOT NULL,
	"craft_id" text NOT NULL,
	"public_name" text NOT NULL,
	"public_name_hi" text NOT NULL,
	"public_display_consent" boolean DEFAULT true NOT NULL,
	"speciality_en" text NOT NULL,
	"speciality_hi" text NOT NULL,
	"years_of_practice" integer DEFAULT 8 NOT NULL,
	"bio_en" text NOT NULL,
	"bio_hi" text NOT NULL,
	"portrait_image" text,
	"image_is_illustrative" boolean DEFAULT true NOT NULL,
	"languages" jsonb DEFAULT '["Hindi"]'::jsonb NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"actor_user_id" text,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "capacity_reservations" (
	"id" text PRIMARY KEY NOT NULL,
	"allocation_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"week_start" date NOT NULL,
	"reserved_units" integer NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"released_at" timestamp with time zone,
	CONSTRAINT "cap_res_pos" CHECK ("capacity_reservations"."reserved_units" > 0)
);
--> statement-breakpoint
CREATE TABLE "cart_items" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"product_id" text NOT NULL,
	"variant_label" text,
	"quantity" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cart_qty_pos" CHECK ("cart_items"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "craft_passports" (
	"id" text PRIMARY KEY NOT NULL,
	"public_id" text NOT NULL,
	"instance_id" text NOT NULL,
	"product_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"artisan_id" text NOT NULL,
	"district_id" text NOT NULL,
	"craft_name_snapshot" text NOT NULL,
	"district_name_snapshot" text NOT NULL,
	"maker_public_name_snapshot" text NOT NULL,
	"material_snapshot" text NOT NULL,
	"production_date" date NOT NULL,
	"trust_status" "trust_status" DEFAULT 'SELF_DECLARED' NOT NULL,
	"issuer_name" text NOT NULL,
	"issuer_type" text DEFAULT 'WORKSHOP' NOT NULL,
	"is_revoked" boolean DEFAULT false NOT NULL,
	"revoked_reason" text,
	"revoked_at" timestamp with time zone,
	"revoked_by_user_id" text,
	"current_chain_hash" text NOT NULL,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crafts" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"district_id" text NOT NULL,
	"name_en" text NOT NULL,
	"name_hi" text NOT NULL,
	"category" text NOT NULL,
	"description_en" text NOT NULL,
	"description_hi" text NOT NULL,
	"materials_summary" text NOT NULL,
	"techniques_summary" text NOT NULL,
	"typical_lead_days" integer DEFAULT 7 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "districts" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_en" text NOT NULL,
	"name_hi" text NOT NULL,
	"region" text NOT NULL,
	"odop_product_en" text NOT NULL,
	"odop_product_hi" text NOT NULL,
	"gi_reference_note" text,
	"gi_registered" boolean DEFAULT false NOT NULL,
	"summary_en" text NOT NULL,
	"summary_hi" text NOT NULL,
	"heritage_context_en" text NOT NULL,
	"hero_image" text NOT NULL,
	"image_is_illustrative" boolean DEFAULT true NOT NULL,
	"latitude" text NOT NULL,
	"longitude" text NOT NULL,
	"is_primary_focus" boolean DEFAULT false NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "evidence_files" (
	"id" text PRIMARY KEY NOT NULL,
	"passport_id" text,
	"provenance_event_id" text,
	"file_url" text NOT NULL,
	"file_type" text NOT NULL,
	"caption" text NOT NULL,
	"sha256_digest" text NOT NULL,
	"uploaded_by_user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title_en" text NOT NULL,
	"title_hi" text,
	"body_en" text NOT NULL,
	"href" text,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_allocations" (
	"id" text PRIMARY KEY NOT NULL,
	"wholesale_request_id" text,
	"order_id" text,
	"workshop_id" text NOT NULL,
	"allocated_units" integer NOT NULL,
	"completed_units" integer DEFAULT 0 NOT NULL,
	"quality_review_units" integer DEFAULT 0 NOT NULL,
	"in_production_units" integer DEFAULT 0 NOT NULL,
	"unit_price_paise" integer NOT NULL,
	"counter_offer_price_paise" integer,
	"counter_offer_notes" text,
	"estimated_completion_date" date NOT NULL,
	"window_start_date" date NOT NULL,
	"window_end_date" date NOT NULL,
	"status" "allocation_status" DEFAULT 'PROPOSED' NOT NULL,
	"responded_by_user_id" text,
	"responded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "alloc_units_pos" CHECK ("order_allocations"."allocated_units" > 0),
	CONSTRAINT "alloc_completed_nonneg" CHECK ("order_allocations"."completed_units" >= 0)
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"product_id" text NOT NULL,
	"variant_label" text,
	"title_snapshot" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_paise" integer NOT NULL,
	"line_total_paise" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"order_number" text NOT NULL,
	"buyer_user_id" text NOT NULL,
	"wholesale_request_id" text,
	"quote_id" text,
	"order_type" text DEFAULT 'RETAIL' NOT NULL,
	"status" "order_status" DEFAULT 'REQUESTED' NOT NULL,
	"destination_country" text DEFAULT 'India' NOT NULL,
	"destination_city" text DEFAULT 'Lucknow' NOT NULL,
	"shipping_address_summary" text NOT NULL,
	"currency_display" text DEFAULT 'INR' NOT NULL,
	"merchandise_subtotal_paise" bigint NOT NULL,
	"estimated_shipping_paise" bigint DEFAULT 0 NOT NULL,
	"estimated_tax_duties_paise" bigint DEFAULT 0 NOT NULL,
	"total_payable_paise" bigint NOT NULL,
	"estimated_dispatch_date" date,
	"export_enquiry_flag" boolean DEFAULT false NOT NULL,
	"notes" text,
	"is_simulated_payment" boolean DEFAULT true NOT NULL,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"amount_paise" bigint NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"status" text DEFAULT 'SIMULATED_CAPTURED' NOT NULL,
	"provider" text DEFAULT 'DEMO_LEDGER' NOT NULL,
	"reference_code" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_images" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"url" text NOT NULL,
	"alt_en" text NOT NULL,
	"alt_hi" text,
	"is_primary" boolean DEFAULT false NOT NULL,
	"is_illustrative" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_instances" (
	"id" text PRIMARY KEY NOT NULL,
	"public_serial" text NOT NULL,
	"product_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"artisan_id" text NOT NULL,
	"batch_code" text NOT NULL,
	"manufactured_on" date NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_variants" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"label" text NOT NULL,
	"sku_suffix" text NOT NULL,
	"price_delta_paise" integer DEFAULT 0 NOT NULL,
	"stock_qty" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "variants_stock_nonneg" CHECK ("product_variants"."stock_qty" >= 0)
);
--> statement-breakpoint
CREATE TABLE "production_updates" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"allocation_id" text,
	"actor_user_id" text NOT NULL,
	"previous_stage" "order_status",
	"new_stage" "order_status" NOT NULL,
	"units_completed_delta" integer DEFAULT 0 NOT NULL,
	"notes" text NOT NULL,
	"evidence_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"sku" text NOT NULL,
	"name_en" text NOT NULL,
	"name_hi" text NOT NULL,
	"artisan_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"district_id" text NOT NULL,
	"craft_id" text NOT NULL,
	"category" text NOT NULL,
	"materials" text NOT NULL,
	"primary_material" text NOT NULL,
	"dimensions" text NOT NULL,
	"weight_grams" integer DEFAULT 280 NOT NULL,
	"retail_price_paise" integer NOT NULL,
	"wholesale_price_paise" integer NOT NULL,
	"moq" integer DEFAULT 10 NOT NULL,
	"wholesale_available" boolean DEFAULT true NOT NULL,
	"lead_time_days" integer DEFAULT 7 NOT NULL,
	"stock_qty" integer DEFAULT 0 NOT NULL,
	"care_instructions_en" text NOT NULL,
	"care_instructions_hi" text NOT NULL,
	"story_en" text NOT NULL,
	"story_hi" text NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"evidence_status" "trust_status" DEFAULT 'SELF_DECLARED' NOT NULL,
	"primary_passport_public_id" text,
	"is_featured" boolean DEFAULT false NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_retail_pos" CHECK ("products"."retail_price_paise" > 0),
	CONSTRAINT "products_wholesale_pos" CHECK ("products"."wholesale_price_paise" > 0),
	CONSTRAINT "products_stock_nonneg" CHECK ("products"."stock_qty" >= 0),
	CONSTRAINT "products_moq_pos" CHECK ("products"."moq" >= 1)
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"company_name" text,
	"country" text DEFAULT 'India' NOT NULL,
	"city" text,
	"phone_private" text,
	"address_private" text,
	"postal_code" text,
	"bio_en" text,
	"bio_hi" text,
	"kyc_note_internal" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "provenance_events" (
	"id" text PRIMARY KEY NOT NULL,
	"passport_id" text NOT NULL,
	"seq" integer NOT NULL,
	"event_type" text NOT NULL,
	"title_en" text NOT NULL,
	"title_hi" text NOT NULL,
	"notes" text NOT NULL,
	"location_public" text NOT NULL,
	"issuer_user_id" text,
	"issuer_label" text NOT NULL,
	"evidence_reference" text,
	"supersedes_event_id" text,
	"prev_event_hash" text NOT NULL,
	"event_hash" text NOT NULL,
	"hmac_signature" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "qr_scan_events" (
	"id" text PRIMARY KEY NOT NULL,
	"queried_public_id" text NOT NULL,
	"passport_id" text,
	"method" text DEFAULT 'MANUAL' NOT NULL,
	"outcome" "scan_outcome" NOT NULL,
	"is_suspicious_report" boolean DEFAULT false NOT NULL,
	"report_reason" text,
	"reporter_email" text,
	"user_agent_summary" text,
	"scanned_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quote_items" (
	"id" text PRIMARY KEY NOT NULL,
	"quote_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_paise" integer NOT NULL,
	"estimated_completion_date" date NOT NULL,
	"line_total_paise" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" text PRIMARY KEY NOT NULL,
	"quote_code" text NOT NULL,
	"wholesale_request_id" text NOT NULL,
	"buyer_user_id" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"merchandise_subtotal_paise" bigint NOT NULL,
	"estimated_shipping_paise" bigint DEFAULT 0 NOT NULL,
	"estimated_duties_tax_paise" bigint DEFAULT 0 NOT NULL,
	"currency_display" text DEFAULT 'INR' NOT NULL,
	"valid_until" date NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"code" "role_code" PRIMARY KEY NOT NULL,
	"label_en" text NOT NULL,
	"label_hi" text NOT NULL,
	"description" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipments" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"carrier" text NOT NULL,
	"tracking_number" text,
	"incoterm" text DEFAULT 'DAP' NOT NULL,
	"origin_city" text DEFAULT 'Lucknow, IN' NOT NULL,
	"destination_city" text NOT NULL,
	"destination_country" text NOT NULL,
	"status" text DEFAULT 'PREPARING' NOT NULL,
	"dispatched_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text,
	"role" "role_code" DEFAULT 'BUYER' NOT NULL,
	"is_demo_account" boolean DEFAULT false NOT NULL,
	"preferred_locale" text DEFAULT 'en' NOT NULL,
	"preferred_currency" text DEFAULT 'INR' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"passport_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"requested_by_user_id" text NOT NULL,
	"reviewer_user_id" text,
	"target_trust_status" "trust_status" DEFAULT 'COOPERATIVE_REVIEWED' NOT NULL,
	"status" "verification_status" DEFAULT 'PENDING' NOT NULL,
	"submission_notes" text NOT NULL,
	"reviewer_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "wholesale_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"request_code" text NOT NULL,
	"buyer_user_id" text NOT NULL,
	"buyer_organisation" text NOT NULL,
	"destination_country" text NOT NULL,
	"destination_city" text NOT NULL,
	"product_id" text,
	"craft_id" text NOT NULL,
	"district_id" text NOT NULL,
	"title" text NOT NULL,
	"quantity" integer NOT NULL,
	"required_material" text NOT NULL,
	"required_quality_tier" text DEFAULT 'Premium' NOT NULL,
	"max_unit_budget_paise" integer NOT NULL,
	"delivery_window_days" integer DEFAULT 30 NOT NULL,
	"requested_by_date" date NOT NULL,
	"natural_language_source" text,
	"ai_interpretation_summary" jsonb,
	"notes" text,
	"status" "wholesale_status" DEFAULT 'OPEN' NOT NULL,
	"shortfall_units" integer DEFAULT 0 NOT NULL,
	"earliest_feasible_date" date,
	"allocation_explanation" text,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wholesale_qty_pos" CHECK ("wholesale_requests"."quantity" > 0),
	CONSTRAINT "wholesale_budget_pos" CHECK ("wholesale_requests"."max_unit_budget_paise" > 0)
);
--> statement-breakpoint
CREATE TABLE "wishlists" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"product_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workshop_capacity" (
	"id" text PRIMARY KEY NOT NULL,
	"workshop_id" text NOT NULL,
	"week_start" date NOT NULL,
	"total_units" integer NOT NULL,
	"committed_units" integer DEFAULT 0 NOT NULL,
	"buffer_days" integer DEFAULT 2 NOT NULL,
	"notes" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workshop_capacity_total_nonneg" CHECK ("workshop_capacity"."total_units" >= 0),
	CONSTRAINT "workshop_capacity_committed_nonneg" CHECK ("workshop_capacity"."committed_units" >= 0)
);
--> statement-breakpoint
CREATE TABLE "workshop_members" (
	"id" text PRIMARY KEY NOT NULL,
	"workshop_id" text NOT NULL,
	"user_id" text NOT NULL,
	"role_title" text DEFAULT 'Artisan' NOT NULL,
	"is_lead" boolean DEFAULT false NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workshops" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_en" text NOT NULL,
	"name_hi" text NOT NULL,
	"district_id" text NOT NULL,
	"craft_id" text NOT NULL,
	"locality_public" text NOT NULL,
	"address_private" text,
	"manager_user_id" text,
	"story_en" text NOT NULL,
	"story_hi" text NOT NULL,
	"weekly_capacity_units" integer DEFAULT 6 NOT NULL,
	"finishing_buffer_days" integer DEFAULT 2 NOT NULL,
	"quality_tier" text DEFAULT 'Premium' NOT NULL,
	"supported_materials" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"default_wholesale_unit_price_paise" integer DEFAULT 210000 NOT NULL,
	"is_cooperative_member" boolean DEFAULT true NOT NULL,
	"trust_status" "trust_status" DEFAULT 'SELF_DECLARED' NOT NULL,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workshops_weekly_cap_nonneg" CHECK ("workshops"."weekly_capacity_units" >= 0),
	CONSTRAINT "workshops_buffer_nonneg" CHECK ("workshops"."finishing_buffer_days" >= 0)
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artisans" ADD CONSTRAINT "artisans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artisans" ADD CONSTRAINT "artisans_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artisans" ADD CONSTRAINT "artisans_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artisans" ADD CONSTRAINT "artisans_craft_id_crafts_id_fk" FOREIGN KEY ("craft_id") REFERENCES "public"."crafts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capacity_reservations" ADD CONSTRAINT "capacity_reservations_allocation_id_order_allocations_id_fk" FOREIGN KEY ("allocation_id") REFERENCES "public"."order_allocations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capacity_reservations" ADD CONSTRAINT "capacity_reservations_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_instance_id_product_instances_id_fk" FOREIGN KEY ("instance_id") REFERENCES "public"."product_instances"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_artisan_id_artisans_id_fk" FOREIGN KEY ("artisan_id") REFERENCES "public"."artisans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_revoked_by_user_id_users_id_fk" FOREIGN KEY ("revoked_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crafts" ADD CONSTRAINT "crafts_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_files" ADD CONSTRAINT "evidence_files_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_files" ADD CONSTRAINT "evidence_files_provenance_event_id_provenance_events_id_fk" FOREIGN KEY ("provenance_event_id") REFERENCES "public"."provenance_events"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_files" ADD CONSTRAINT "evidence_files_uploaded_by_user_id_users_id_fk" FOREIGN KEY ("uploaded_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_allocations" ADD CONSTRAINT "order_allocations_wholesale_request_id_wholesale_requests_id_fk" FOREIGN KEY ("wholesale_request_id") REFERENCES "public"."wholesale_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_allocations" ADD CONSTRAINT "order_allocations_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_allocations" ADD CONSTRAINT "order_allocations_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_allocations" ADD CONSTRAINT "order_allocations_responded_by_user_id_users_id_fk" FOREIGN KEY ("responded_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_buyer_user_id_users_id_fk" FOREIGN KEY ("buyer_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_wholesale_request_id_wholesale_requests_id_fk" FOREIGN KEY ("wholesale_request_id") REFERENCES "public"."wholesale_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_quote_id_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_instances" ADD CONSTRAINT "product_instances_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_instances" ADD CONSTRAINT "product_instances_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_instances" ADD CONSTRAINT "product_instances_artisan_id_artisans_id_fk" FOREIGN KEY ("artisan_id") REFERENCES "public"."artisans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "production_updates" ADD CONSTRAINT "production_updates_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "production_updates" ADD CONSTRAINT "production_updates_allocation_id_order_allocations_id_fk" FOREIGN KEY ("allocation_id") REFERENCES "public"."order_allocations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "production_updates" ADD CONSTRAINT "production_updates_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_artisan_id_artisans_id_fk" FOREIGN KEY ("artisan_id") REFERENCES "public"."artisans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_craft_id_crafts_id_fk" FOREIGN KEY ("craft_id") REFERENCES "public"."crafts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_events" ADD CONSTRAINT "provenance_events_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_events" ADD CONSTRAINT "provenance_events_issuer_user_id_users_id_fk" FOREIGN KEY ("issuer_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qr_scan_events" ADD CONSTRAINT "qr_scan_events_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote_items" ADD CONSTRAINT "quote_items_quote_id_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote_items" ADD CONSTRAINT "quote_items_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_wholesale_request_id_wholesale_requests_id_fk" FOREIGN KEY ("wholesale_request_id") REFERENCES "public"."wholesale_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_buyer_user_id_users_id_fk" FOREIGN KEY ("buyer_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_roles_code_fk" FOREIGN KEY ("role") REFERENCES "public"."roles"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_requested_by_user_id_users_id_fk" FOREIGN KEY ("requested_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_reviewer_user_id_users_id_fk" FOREIGN KEY ("reviewer_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_buyer_user_id_users_id_fk" FOREIGN KEY ("buyer_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_craft_id_crafts_id_fk" FOREIGN KEY ("craft_id") REFERENCES "public"."crafts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshop_capacity" ADD CONSTRAINT "workshop_capacity_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshop_members" ADD CONSTRAINT "workshop_members_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshop_members" ADD CONSTRAINT "workshop_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshops" ADD CONSTRAINT "workshops_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshops" ADD CONSTRAINT "workshops_craft_id_crafts_id_fk" FOREIGN KEY ("craft_id") REFERENCES "public"."crafts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshops" ADD CONSTRAINT "workshops_manager_user_id_users_id_fk" FOREIGN KEY ("manager_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_provider_idx" ON "accounts" USING btree ("provider","provider_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "artisans_slug_idx" ON "artisans" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "audit_logs_entity_idx" ON "audit_logs" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "cap_res_workshop_week_idx" ON "capacity_reservations" USING btree ("workshop_id","week_start");--> statement-breakpoint
CREATE INDEX "cap_res_alloc_idx" ON "capacity_reservations" USING btree ("allocation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cart_items_unique_idx" ON "cart_items" USING btree ("user_id","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "craft_passports_public_id_idx" ON "craft_passports" USING btree ("public_id");--> statement-breakpoint
CREATE INDEX "craft_passports_product_idx" ON "craft_passports" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "craft_passports_trust_idx" ON "craft_passports" USING btree ("trust_status");--> statement-breakpoint
CREATE UNIQUE INDEX "crafts_slug_idx" ON "crafts" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "districts_slug_idx" ON "districts" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "notifications_user_idx" ON "notifications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "order_allocations_request_idx" ON "order_allocations" USING btree ("wholesale_request_id");--> statement-breakpoint
CREATE INDEX "order_allocations_workshop_idx" ON "order_allocations" USING btree ("workshop_id");--> statement-breakpoint
CREATE INDEX "order_allocations_order_idx" ON "order_allocations" USING btree ("order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "orders_number_idx" ON "orders" USING btree ("order_number");--> statement-breakpoint
CREATE INDEX "orders_buyer_idx" ON "orders" USING btree ("buyer_user_id");--> statement-breakpoint
CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");--> statement-breakpoint
CREATE INDEX "product_images_product_idx" ON "product_images" USING btree ("product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "product_instances_serial_idx" ON "product_instances" USING btree ("public_serial");--> statement-breakpoint
CREATE UNIQUE INDEX "product_variants_unique_idx" ON "product_variants" USING btree ("product_id","sku_suffix");--> statement-breakpoint
CREATE INDEX "production_updates_order_idx" ON "production_updates" USING btree ("order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "products_slug_idx" ON "products" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "products_sku_idx" ON "products" USING btree ("sku");--> statement-breakpoint
CREATE INDEX "products_district_idx" ON "products" USING btree ("district_id");--> statement-breakpoint
CREATE INDEX "products_craft_idx" ON "products" USING btree ("craft_id");--> statement-breakpoint
CREATE INDEX "products_workshop_idx" ON "products" USING btree ("workshop_id");--> statement-breakpoint
CREATE UNIQUE INDEX "provenance_events_passport_seq_idx" ON "provenance_events" USING btree ("passport_id","seq");--> statement-breakpoint
CREATE INDEX "provenance_events_passport_idx" ON "provenance_events" USING btree ("passport_id");--> statement-breakpoint
CREATE INDEX "qr_scan_events_passport_idx" ON "qr_scan_events" USING btree ("passport_id");--> statement-breakpoint
CREATE UNIQUE INDEX "quotes_code_idx" ON "quotes" USING btree ("quote_code");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_token_hash_idx" ON "sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "verification_requests_status_idx" ON "verification_requests" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "wholesale_requests_code_idx" ON "wholesale_requests" USING btree ("request_code");--> statement-breakpoint
CREATE INDEX "wholesale_requests_buyer_idx" ON "wholesale_requests" USING btree ("buyer_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "wishlists_unique_idx" ON "wishlists" USING btree ("user_id","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "workshop_capacity_unique_idx" ON "workshop_capacity" USING btree ("workshop_id","week_start");--> statement-breakpoint
CREATE UNIQUE INDEX "workshop_members_unique_idx" ON "workshop_members" USING btree ("workshop_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "workshops_slug_idx" ON "workshops" USING btree ("slug");