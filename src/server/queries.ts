import { and, asc, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  artisans,
  cartItems,
  craftPassports,
  crafts,
  districts,
  evidenceFiles,
  orderAllocations,
  orders,
  productImages,
  products,
  productVariants,
  provenanceEvents,
  wishlists,
  workshops,
  workshopCapacity,
} from "@/db/schema";
import { verifyEventChain } from "@/lib/provenance";

export interface ProductFilterParams {
  q?: string;
  district?: string;
  craft?: string;
  material?: string;
  maxPriceInr?: number;
  minPriceInr?: number;
  maxLeadTime?: number;
  wholesaleOnly?: boolean;
  sort?: string;
  limit?: number;
  offset?: number;
}

export async function getPublicDistricts() {
  const db = await getDb();
  const [rows, prodCounts, wsCounts] = await Promise.all([
    db.select().from(districts).orderBy(asc(districts.displayOrder)),
    db
      .select({
        districtId: products.districtId,
        cnt: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(and(eq(products.isPublished, true), eq(products.isDeleted, false)))
      .groupBy(products.districtId),
    db
      .select({
        districtId: workshops.districtId,
        cnt: sql<number>`count(*)::int`,
      })
      .from(workshops)
      .groupBy(workshops.districtId),
  ]);

  const prodMap = new Map(prodCounts.map((r) => [r.districtId, r.cnt]));
  const wsMap = new Map(wsCounts.map((r) => [r.districtId, r.cnt]));

  return rows.map((d) => ({
    id: d.id,
    slug: d.slug,
    nameEn: d.nameEn,
    nameHi: d.nameHi,
    region: d.region,
    odopProductEn: d.odopProductEn,
    odopProductHi: d.odopProductHi,
    giReferenceNote: d.giReferenceNote,
    giRegistered: d.giRegistered,
    summaryEn: d.summaryEn,
    summaryHi: d.summaryHi,
    heritageContextEn: d.heritageContextEn,
    heroImage: d.heroImage,
    imageIsIllustrative: d.imageIsIllustrative,
    latitude: d.latitude,
    longitude: d.longitude,
    isPrimaryFocus: d.isPrimaryFocus,
    displayOrder: d.displayOrder,
    productCount: prodMap.get(d.id) ?? 0,
    workshopCount: wsMap.get(d.id) ?? 0,
  }));
}

export async function getPublicDistrictBySlug(slug: string) {
  const db = await getDb();
  const [district] = await db.select().from(districts).where(eq(districts.slug, slug)).limit(1);
  if (!district) return null;

  const districtCrafts = await db.select().from(crafts).where(eq(crafts.districtId, district.id));
  const districtWorkshops = await db
    .select({
      id: workshops.id,
      slug: workshops.slug,
      nameEn: workshops.nameEn,
      nameHi: workshops.nameHi,
      localityPublic: workshops.localityPublic,
      storyEn: workshops.storyEn,
      storyHi: workshops.storyHi,
      weeklyCapacityUnits: workshops.weeklyCapacityUnits,
      qualityTier: workshops.qualityTier,
      trustStatus: workshops.trustStatus,
    })
    .from(workshops)
    .where(eq(workshops.districtId, district.id));

  const districtProducts = await getPublicProducts({ district: slug, limit: 24 });
  return { district, crafts: districtCrafts, workshops: districtWorkshops, products: districtProducts.items };
}

export async function getPublicCrafts() {
  const db = await getDb();
  return db
    .select({
      id: crafts.id,
      slug: crafts.slug,
      districtId: crafts.districtId,
      nameEn: crafts.nameEn,
      nameHi: crafts.nameHi,
      category: crafts.category,
      descriptionEn: crafts.descriptionEn,
      descriptionHi: crafts.descriptionHi,
      materialsSummary: crafts.materialsSummary,
      techniquesSummary: crafts.techniquesSummary,
      typicalLeadDays: crafts.typicalLeadDays,
    })
    .from(crafts)
    .orderBy(asc(crafts.nameEn));
}

export async function getPublicProducts(filters: ProductFilterParams = {}) {
  const db = await getDb();
  const conditions = [eq(products.isPublished, true), eq(products.isDeleted, false)];

  if (filters.q && filters.q.trim().length > 0) {
    const term = `%${filters.q.trim()}%`;
    conditions.push(
      or(
        ilike(products.nameEn, term),
        ilike(products.nameHi, term),
        ilike(products.storyEn, term),
        ilike(products.materials, term),
        ilike(products.category, term)
      )!
    );
  }

  if (filters.district) {
    conditions.push(eq(districts.slug, filters.district));
  }
  if (filters.craft) {
    conditions.push(eq(crafts.slug, filters.craft));
  }
  if (filters.material) {
    conditions.push(ilike(products.primaryMaterial, filters.material));
  }
  if (typeof filters.minPriceInr === "number" && Number.isFinite(filters.minPriceInr)) {
    conditions.push(gte(products.retailPricePaise, Math.round(filters.minPriceInr * 100)));
  }
  if (typeof filters.maxPriceInr === "number" && Number.isFinite(filters.maxPriceInr)) {
    conditions.push(lte(products.retailPricePaise, Math.round(filters.maxPriceInr * 100)));
  }
  if (typeof filters.maxLeadTime === "number" && Number.isFinite(filters.maxLeadTime)) {
    conditions.push(lte(products.leadTimeDays, filters.maxLeadTime));
  }
  if (filters.wholesaleOnly) {
    conditions.push(eq(products.wholesaleAvailable, true));
  }

  let orderByClause = desc(products.isFeatured);
  switch (filters.sort) {
    case "price_asc":
      orderByClause = asc(products.retailPricePaise);
      break;
    case "price_desc":
      orderByClause = desc(products.retailPricePaise);
      break;
    case "lead_asc":
      orderByClause = asc(products.leadTimeDays);
      break;
    case "newest":
      orderByClause = desc(products.createdAt);
      break;
    default:
      orderByClause = desc(products.isFeatured);
      break;
  }

  const limit = Math.min(Math.max(filters.limit ?? 24, 1), 60);
  const offset = Math.max(filters.offset ?? 0, 0);

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      sku: products.sku,
      nameEn: products.nameEn,
      nameHi: products.nameHi,
      category: products.category,
      materials: products.materials,
      primaryMaterial: products.primaryMaterial,
      dimensions: products.dimensions,
      retailPricePaise: products.retailPricePaise,
      wholesalePricePaise: products.wholesalePricePaise,
      moq: products.moq,
      wholesaleAvailable: products.wholesaleAvailable,
      leadTimeDays: products.leadTimeDays,
      stockQty: products.stockQty,
      evidenceStatus: products.evidenceStatus,
      primaryPassportPublicId: products.primaryPassportPublicId,
      isFeatured: products.isFeatured,
      storyEn: products.storyEn,
      storyHi: products.storyHi,
      districtSlug: districts.slug,
      districtNameEn: districts.nameEn,
      districtNameHi: districts.nameHi,
      craftSlug: crafts.slug,
      craftNameEn: crafts.nameEn,
      craftNameHi: crafts.nameHi,
      artisanSlug: artisans.slug,
      artisanPublicName: artisans.publicName,
      artisanPublicNameHi: artisans.publicNameHi,
      workshopId: workshops.id,
      workshopNameEn: workshops.nameEn,
      workshopLocality: workshops.localityPublic,
      primaryImage: sql<string | null>`(SELECT url FROM product_images pi WHERE pi.product_id = ${products.id} ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1)`,
    })
    .from(products)
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .innerJoin(artisans, eq(products.artisanId, artisans.id))
    .innerJoin(workshops, eq(products.workshopId, workshops.id))
    .where(and(...conditions))
    .orderBy(orderByClause, asc(products.nameEn))
    .limit(limit)
    .offset(offset);

  const [countRes] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(products)
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .where(and(...conditions));

  return { items: rows, total: countRes?.total ?? rows.length };
}

export async function getPublicProductBySlug(slug: string) {
  const db = await getDb();
  const [row] = await db
    .select({
      id: products.id,
      slug: products.slug,
      sku: products.sku,
      nameEn: products.nameEn,
      nameHi: products.nameHi,
      category: products.category,
      materials: products.materials,
      primaryMaterial: products.primaryMaterial,
      dimensions: products.dimensions,
      weightGrams: products.weightGrams,
      retailPricePaise: products.retailPricePaise,
      wholesalePricePaise: products.wholesalePricePaise,
      moq: products.moq,
      wholesaleAvailable: products.wholesaleAvailable,
      leadTimeDays: products.leadTimeDays,
      stockQty: products.stockQty,
      careInstructionsEn: products.careInstructionsEn,
      careInstructionsHi: products.careInstructionsHi,
      storyEn: products.storyEn,
      storyHi: products.storyHi,
      tags: products.tags,
      evidenceStatus: products.evidenceStatus,
      primaryPassportPublicId: products.primaryPassportPublicId,
      isPublished: products.isPublished,
      districtId: districts.id,
      districtSlug: districts.slug,
      districtNameEn: districts.nameEn,
      districtNameHi: districts.nameHi,
      odopProductEn: districts.odopProductEn,
      craftId: crafts.id,
      craftSlug: crafts.slug,
      craftNameEn: crafts.nameEn,
      craftNameHi: crafts.nameHi,
      artisanSlug: artisans.slug,
      artisanPublicName: artisans.publicName,
      artisanPublicNameHi: artisans.publicNameHi,
      artisanSpecialityEn: artisans.specialityEn,
      artisanYears: artisans.yearsOfPractice,
      artisanPortrait: artisans.portraitImage,
      workshopId: workshops.id,
      workshopNameEn: workshops.nameEn,
      workshopNameHi: workshops.nameHi,
      workshopLocality: workshops.localityPublic,
      workshopWeeklyCap: workshops.weeklyCapacityUnits,
      workshopTrust: workshops.trustStatus,
    })
    .from(products)
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .innerJoin(artisans, eq(products.artisanId, artisans.id))
    .innerJoin(workshops, eq(products.workshopId, workshops.id))
    .where(and(eq(products.slug, slug), eq(products.isDeleted, false)))
    .limit(1);

  if (!row) return null;

  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, row.id))
    .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder));

  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, row.id))
    .orderBy(asc(productVariants.label));

  return { product: row, images, variants };
}

export async function getPublicArtisanBySlug(slug: string) {
  const db = await getDb();
  const [artisan] = await db
    .select({
      id: artisans.id,
      slug: artisans.slug,
      publicName: artisans.publicName,
      publicNameHi: artisans.publicNameHi,
      publicDisplayConsent: artisans.publicDisplayConsent,
      specialityEn: artisans.specialityEn,
      specialityHi: artisans.specialityHi,
      yearsOfPractice: artisans.yearsOfPractice,
      bioEn: artisans.bioEn,
      bioHi: artisans.bioHi,
      portraitImage: artisans.portraitImage,
      imageIsIllustrative: artisans.imageIsIllustrative,
      languages: artisans.languages,
      isDemoRecord: artisans.isDemoRecord,
      districtSlug: districts.slug,
      districtNameEn: districts.nameEn,
      districtNameHi: districts.nameHi,
      craftNameEn: crafts.nameEn,
      craftNameHi: crafts.nameHi,
      workshopId: workshops.id,
      workshopNameEn: workshops.nameEn,
      workshopNameHi: workshops.nameHi,
      workshopLocality: workshops.localityPublic,
      workshopStoryEn: workshops.storyEn,
      workshopTrust: workshops.trustStatus,
      weeklyCapacityUnits: workshops.weeklyCapacityUnits,
    })
    .from(artisans)
    .innerJoin(districts, eq(artisans.districtId, districts.id))
    .innerJoin(crafts, eq(artisans.craftId, crafts.id))
    .innerJoin(workshops, eq(artisans.workshopId, workshops.id))
    .where(eq(artisans.slug, slug))
    .limit(1);

  if (!artisan) return null;

  const makerProducts = await db
    .select({
      id: products.id,
      slug: products.slug,
      nameEn: products.nameEn,
      nameHi: products.nameHi,
      retailPricePaise: products.retailPricePaise,
      evidenceStatus: products.evidenceStatus,
      primaryPassportPublicId: products.primaryPassportPublicId,
      primaryImage: sql<string | null>`(SELECT url FROM product_images pi WHERE pi.product_id = ${products.id} ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1)`,
    })
    .from(products)
    .where(and(eq(products.artisanId, artisan.id), eq(products.isPublished, true), eq(products.isDeleted, false)));

  return { artisan, products: makerProducts };
}

/**
 * Strictly public Craft Passport query — never selects or exposes private addresses,
 * emails, telephone numbers, or KYC records.
 */
export async function getPublicPassport(rawPublicId: string) {
  const publicId = rawPublicId.trim().toUpperCase();
  const db = await getDb();
  const [passport] = await db
    .select({
      id: craftPassports.id,
      publicId: craftPassports.publicId,
      craftNameSnapshot: craftPassports.craftNameSnapshot,
      districtNameSnapshot: craftPassports.districtNameSnapshot,
      makerPublicNameSnapshot: craftPassports.makerPublicNameSnapshot,
      materialSnapshot: craftPassports.materialSnapshot,
      productionDate: craftPassports.productionDate,
      trustStatus: craftPassports.trustStatus,
      issuerName: craftPassports.issuerName,
      issuerType: craftPassports.issuerType,
      isRevoked: craftPassports.isRevoked,
      revokedReason: craftPassports.revokedReason,
      revokedAt: craftPassports.revokedAt,
      currentChainHash: craftPassports.currentChainHash,
      isDemoRecord: craftPassports.isDemoRecord,
      issuedAt: craftPassports.issuedAt,
      productId: products.id,
      productSlug: products.slug,
      productNameEn: products.nameEn,
      productNameHi: products.nameHi,
      productImage: sql<string | null>`(SELECT url FROM product_images pi WHERE pi.product_id = ${products.id} ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1)`,
      workshopNameEn: workshops.nameEn,
      workshopLocality: workshops.localityPublic,
      artisanSlug: artisans.slug,
      districtSlug: districts.slug,
    })
    .from(craftPassports)
    .innerJoin(products, eq(craftPassports.productId, products.id))
    .innerJoin(workshops, eq(craftPassports.workshopId, workshops.id))
    .innerJoin(artisans, eq(craftPassports.artisanId, artisans.id))
    .innerJoin(districts, eq(craftPassports.districtId, districts.id))
    .where(eq(craftPassports.publicId, publicId))
    .limit(1);

  if (!passport) return null;

  const events = await db
    .select({
      id: provenanceEvents.id,
      seq: provenanceEvents.seq,
      eventType: provenanceEvents.eventType,
      titleEn: provenanceEvents.titleEn,
      titleHi: provenanceEvents.titleHi,
      notes: provenanceEvents.notes,
      locationPublic: provenanceEvents.locationPublic,
      issuerLabel: provenanceEvents.issuerLabel,
      evidenceReference: provenanceEvents.evidenceReference,
      supersedesEventId: provenanceEvents.supersedesEventId,
      prevEventHash: provenanceEvents.prevEventHash,
      eventHash: provenanceEvents.eventHash,
      hmacSignature: provenanceEvents.hmacSignature,
      occurredAt: provenanceEvents.occurredAt,
      recordedAt: provenanceEvents.recordedAt,
    })
    .from(provenanceEvents)
    .where(eq(provenanceEvents.passportId, passport.id))
    .orderBy(asc(provenanceEvents.seq));

  const files = await db
    .select({
      id: evidenceFiles.id,
      provenanceEventId: evidenceFiles.provenanceEventId,
      fileUrl: evidenceFiles.fileUrl,
      fileType: evidenceFiles.fileType,
      caption: evidenceFiles.caption,
      sha256Digest: evidenceFiles.sha256Digest,
      createdAt: evidenceFiles.createdAt,
    })
    .from(evidenceFiles)
    .where(eq(evidenceFiles.passportId, passport.id));

  const integrity = verifyEventChain(passport.publicId, events);

  return {
    passport,
    events,
    evidenceFiles: files,
    integrity,
  };
}

export async function getUserCartAndWishlistCounts(userId: string) {
  const db = await getDb();
  const [cart] = await db
    .select({ count: sql<number>`COALESCE(SUM(${cartItems.quantity}), 0)::int` })
    .from(cartItems)
    .where(eq(cartItems.userId, userId));
  const [wish] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(wishlists)
    .where(eq(wishlists.userId, userId));
  return {
    cartCount: cart?.count ?? 0,
    wishlistCount: wish?.count ?? 0,
  };
}

export async function getDistributedOrderProgress(orderId: string) {
  const db = await getDb();
  const allocs = await db
    .select({
      id: orderAllocations.id,
      allocatedUnits: orderAllocations.allocatedUnits,
      completedUnits: orderAllocations.completedUnits,
      qualityReviewUnits: orderAllocations.qualityReviewUnits,
      inProductionUnits: orderAllocations.inProductionUnits,
      unitPricePaise: orderAllocations.unitPricePaise,
      estimatedCompletionDate: orderAllocations.estimatedCompletionDate,
      status: orderAllocations.status,
      workshopId: workshops.id,
      workshopNameEn: workshops.nameEn,
      workshopLocality: workshops.localityPublic,
    })
    .from(orderAllocations)
    .innerJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
    .where(eq(orderAllocations.orderId, orderId));

  const summary = allocs.reduce(
    (acc, a) => ({
      ordered: acc.ordered + a.allocatedUnits,
      completed: acc.completed + a.completedUnits,
      qualityReview: acc.qualityReview + a.qualityReviewUnits,
      inProduction: acc.inProduction + a.inProductionUnits,
    }),
    { ordered: 0, completed: 0, qualityReview: 0, inProduction: 0 }
  );

  return { allocations: allocs, summary };
}

export async function getAllWorkshopsWithCapacity() {
  const db = await getDb();
  const ws = await db
    .select({
      id: workshops.id,
      slug: workshops.slug,
      nameEn: workshops.nameEn,
      nameHi: workshops.nameHi,
      districtId: workshops.districtId,
      craftId: workshops.craftId,
      localityPublic: workshops.localityPublic,
      weeklyCapacityUnits: workshops.weeklyCapacityUnits,
      finishingBufferDays: workshops.finishingBufferDays,
      qualityTier: workshops.qualityTier,
      supportedMaterials: workshops.supportedMaterials,
      defaultWholesaleUnitPricePaise: workshops.defaultWholesaleUnitPricePaise,
      trustStatus: workshops.trustStatus,
      districtNameEn: districts.nameEn,
      craftNameEn: crafts.nameEn,
    })
    .from(workshops)
    .innerJoin(districts, eq(workshops.districtId, districts.id))
    .innerJoin(crafts, eq(workshops.craftId, crafts.id))
    .orderBy(asc(workshops.nameEn));

  const slots = await db
    .select()
    .from(workshopCapacity)
    .orderBy(asc(workshopCapacity.weekStart));

  return ws.map((w) => ({
    ...w,
    slots: slots.filter((s) => s.workshopId === w.id),
  }));
}

export async function getOrderMetricsSummary() {
  const db = await getDb();
  const rows = await db
    .select({
      status: orders.status,
      count: sql<number>`count(*)::int`,
      totalPaise: sql<number>`COALESCE(SUM(${orders.merchandiseSubtotalPaise}), 0)::bigint`,
    })
    .from(orders)
    .groupBy(orders.status);
  return rows;
}
