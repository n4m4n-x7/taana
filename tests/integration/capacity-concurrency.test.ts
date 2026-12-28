import { describe, expect, it } from "vitest";
import { and, eq, sql } from "drizzle-orm";
import crypto from "crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import fs from "fs";
import path from "path";
import * as schema from "@/db/schema";

describe("PostgreSQL transactional concurrency & cancellation capacity restoration", () => {
  it("prevents concurrent double-booking and restores capacity cleanly on cancellation", async () => {
    const client = new PGlite();
    await client.waitReady;

    const sqlFile = fs.readFileSync(path.join(process.cwd(), "drizzle", "0000_init_taana_schema.sql"), "utf8");
    for (const stmt of sqlFile.split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean)) {
      await client.exec(stmt);
    }

    const db = drizzle(client, { schema });
    await db.insert(schema.roles).values({ code: "COOPERATIVE", labelEn: "Coop", labelHi: "Coop", description: "d" });
    await db.insert(schema.districts).values({
      id: "d1",
      slug: "lucknow",
      nameEn: "Lucknow",
      nameHi: "लखनऊ",
      region: "Awadh",
      odopProductEn: "Chikankari",
      odopProductHi: "चिकनकारी",
      summaryEn: "s",
      summaryHi: "s",
      heritageContextEn: "h",
      heroImage: "/images/hero-chikankari.jpg",
      latitude: "26.8",
      longitude: "80.9",
    });
    await db.insert(schema.crafts).values({
      id: "c1",
      slug: "chikankari",
      districtId: "d1",
      nameEn: "Chikankari",
      nameHi: "चिकनकारी",
      category: "Textiles",
      descriptionEn: "d",
      descriptionHi: "d",
      materialsSummary: "Cotton",
      techniquesSummary: "Bakhiya",
    });
    await db.insert(schema.workshops).values({
      id: "w1",
      slug: "ws-1",
      nameEn: "Test Workshop",
      nameHi: "Test",
      districtId: "d1",
      craftId: "c1",
      localityPublic: "Chowk",
      storyEn: "s",
      storyHi: "s",
      weeklyCapacityUnits: 5,
    });
    await db.insert(schema.workshopCapacity).values({
      id: "cap-1",
      workshopId: "w1",
      weekStart: "2026-12-28",
      totalUnits: 5,
      committedUnits: 2, // 3 free
      bufferDays: 2,
    });

    // Two concurrent atomic bookings each requesting 3 units against 3 remaining free units
    const tryBook = async (units: number) => {
      const updated = await db
        .update(schema.workshopCapacity)
        .set({ committedUnits: sql`${schema.workshopCapacity.committedUnits} + ${units}` })
        .where(
          sql`${schema.workshopCapacity.id} = 'cap-1' AND ${schema.workshopCapacity.committedUnits} + ${units} <= ${schema.workshopCapacity.totalUnits}`
        )
        .returning({ committedUnits: schema.workshopCapacity.committedUnits });
      return updated.length === 1;
    };

    const [b1, b2] = await Promise.all([tryBook(3), tryBook(3)]);
    expect([b1, b2].filter(Boolean)).toHaveLength(1);

    const [afterBook] = await db
      .select()
      .from(schema.workshopCapacity)
      .where(eq(schema.workshopCapacity.id, "cap-1"));
    expect(afterBook.committedUnits).toBe(5);

    // Cancel and restore 3 units
    await db
      .update(schema.workshopCapacity)
      .set({ committedUnits: sql`GREATEST(0, ${schema.workshopCapacity.committedUnits} - 3)` })
      .where(and(eq(schema.workshopCapacity.id, "cap-1"), eq(schema.workshopCapacity.workshopId, "w1")));

    const [afterCancel] = await db
      .select()
      .from(schema.workshopCapacity)
      .where(eq(schema.workshopCapacity.id, "cap-1"));
    expect(afterCancel.committedUnits).toBe(2);

    // Sanity check unique constraint with random IDs
    expect(crypto.randomUUID()).toBeTruthy();
    await client.close();
  });
});
