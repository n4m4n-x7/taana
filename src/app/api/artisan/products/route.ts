import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  artisans,
  craftPassports,
  crafts,
  districts,
  productImages,
  productInstances,
  products,
  provenanceEvents,
  workshops,
} from "@/db/schema";
import { canManageWorkshop, getSessionUser } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { computeEventIntegrity, GENESIS_EVENT_HASH } from "@/lib/provenance";

const CreateProductSchema = z.object({
  workshopId: z.string().optional(),
  nameEn: z.string().min(3).max(120),
  nameHi: z.string().min(2).max(120),
  category: z.string().min(2).max(60),
  materials: z.string().min(3).max(200),
  primaryMaterial: z.string().min(2).max(40),
  dimensions: z.string().min(2).max(120).default("Standard handcrafted sizing"),
  retailPriceInr: z.number().positive().max(500000),
  wholesalePriceInr: z.number().positive().max(500000),
  moq: z.number().int().min(1).max(200).default(10),
  leadTimeDays: z.number().int().min(1).max(120).default(7),
  stockQty: z.number().int().min(0).max(500).default(5),
  storyEn: z.string().min(5).max(1200),
  storyHi: z.string().min(2).max(1200).optional(),
  careInstructionsEn: z.string().max(400).optional(),
  imageUrl: z.string().max(500).optional(),
  tags: z.array(z.string()).max(10).optional(),
  issuePassport: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["ARTISAN", "COOPERATIVE", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Only artisans, cooperatives, or admins can create listings." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = CreateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid product data." }, { status: 400 });
  }

  const workshopId = parsed.data.workshopId || user.workshopIds[0];
  if (!workshopId || !canManageWorkshop(user, workshopId)) {
    return NextResponse.json({ error: "Forbidden for this workshop." }, { status: 403 });
  }

  const db = await getDb();
  const [ws] = await db.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1);
  if (!ws) return NextResponse.json({ error: "Workshop not found." }, { status: 404 });

  const [dist] = await db.select().from(districts).where(eq(districts.id, ws.districtId)).limit(1);
  const [craft] = await db.select().from(crafts).where(eq(crafts.id, ws.craftId)).limit(1);
  const [art] = user.artisanId
    ? await db.select().from(artisans).where(eq(artisans.id, user.artisanId)).limit(1)
    : await db.select().from(artisans).where(eq(artisans.workshopId, ws.id)).limit(1);

  if (!dist || !craft || !art) {
    return NextResponse.json({ error: "Workshop metadata incomplete." }, { status: 400 });
  }

  const productId = `prod-${crypto.randomUUID()}`;
  const slug = `${slugify(parsed.data.nameEn)}-${crypto.randomBytes(2).toString("hex")}`;
  const sku = `${dist.slug.slice(0, 3).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const passportPublicId = parsed.data.issuePassport
    ? `${dist.slug.slice(0, 3).toUpperCase()}-${craft.slug.slice(0, 3).toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 8999)}`
    : null;

  await db.transaction(async (tx) => {
    await tx.insert(products).values({
      id: productId,
      slug,
      sku,
      nameEn: parsed.data.nameEn.trim(),
      nameHi: parsed.data.nameHi.trim(),
      artisanId: art.id,
      workshopId: ws.id,
      districtId: ws.districtId,
      craftId: ws.craftId,
      category: parsed.data.category.trim(),
      materials: parsed.data.materials.trim(),
      primaryMaterial: parsed.data.primaryMaterial.trim(),
      dimensions: parsed.data.dimensions.trim(),
      retailPricePaise: Math.round(parsed.data.retailPriceInr * 100),
      wholesalePricePaise: Math.round(parsed.data.wholesalePriceInr * 100),
      moq: parsed.data.moq,
      wholesaleAvailable: true,
      leadTimeDays: parsed.data.leadTimeDays,
      stockQty: parsed.data.stockQty,
      careInstructionsEn: parsed.data.careInstructionsEn?.trim() || "Gentle care recommended. Handle handmade finishes softly.",
      careInstructionsHi: "हल्के हाथ से सावधानीपूर्वक देखभाल करें।",
      storyEn: parsed.data.storyEn.trim(),
      storyHi: parsed.data.storyHi?.trim() || parsed.data.storyEn.trim(),
      tags: parsed.data.tags ?? [],
      evidenceStatus: "SELF_DECLARED",
      primaryPassportPublicId: passportPublicId,
      isPublished: true,
      isDemoRecord: user.isDemoAccount,
    });

    await tx.insert(productImages).values({
      id: `img-${crypto.randomUUID()}`,
      productId,
      url: parsed.data.imageUrl?.trim() || "/images/noor-kurta.jpg",
      altEn: parsed.data.nameEn.trim(),
      isPrimary: true,
      isIllustrative: !parsed.data.imageUrl?.startsWith("/uploads/"),
    });

    if (passportPublicId) {
      const instId = `inst-${crypto.randomUUID()}`;
      const passId = `pass-${crypto.randomUUID()}`;
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      await tx.insert(productInstances).values({
        id: instId,
        publicSerial: passportPublicId,
        productId,
        workshopId: ws.id,
        artisanId: art.id,
        batchCode: `BATCH-${dateStr.replace(/-/g, "")}`,
        manufacturedOn: dateStr,
        status: "ACTIVE",
      });

      const { eventHash, hmacSignature } = computeEventIntegrity({
        passportPublicId,
        seq: 1,
        eventType: "FABRIC_RECEIVED",
        titleEn: "Listing & self-declared origin recorded",
        notes: `Self-declared by ${ws.nameEn}. Pending cooperative review if requested.`,
        locationPublic: ws.localityPublic,
        issuerLabel: ws.nameEn,
        evidenceReference: null,
        supersedesEventId: null,
        occurredAtIso: now.toISOString(),
        prevEventHash: GENESIS_EVENT_HASH,
      });

      await tx.insert(craftPassports).values({
        id: passId,
        publicId: passportPublicId,
        instanceId: instId,
        productId,
        workshopId: ws.id,
        artisanId: art.id,
        districtId: ws.districtId,
        craftNameSnapshot: craft.nameEn,
        districtNameSnapshot: dist.nameEn,
        makerPublicNameSnapshot: art.publicDisplayConsent ? art.publicName : "Collective Maker",
        materialSnapshot: parsed.data.materials.trim(),
        productionDate: dateStr,
        trustStatus: "SELF_DECLARED",
        issuerName: ws.nameEn,
        issuerType: "WORKSHOP",
        currentChainHash: eventHash,
        isDemoRecord: user.isDemoAccount,
      });

      await tx.insert(provenanceEvents).values({
        id: `ev-${crypto.randomUUID()}`,
        passportId: passId,
        seq: 1,
        eventType: "FABRIC_RECEIVED",
        titleEn: "Listing & self-declared origin recorded",
        titleHi: "उत्पाद विवरण और स्व-घोषित उद्गम दर्ज",
        notes: `Self-declared by ${ws.nameEn}. Pending cooperative review if requested.`,
        locationPublic: ws.localityPublic,
        issuerUserId: user.id,
        issuerLabel: ws.nameEn,
        prevEventHash: GENESIS_EVENT_HASH,
        eventHash,
        hmacSignature,
        occurredAt: now,
      });
    }
  });

  return NextResponse.json({ id: productId, slug, passportPublicId }, { status: 201 });
}
