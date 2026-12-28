import crypto from "crypto";
import { addDays, format } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  auditLogs,
  cartItems,
  orderItems,
  orders,
  payments,
  productionUpdates,
  products,
  shipments,
} from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { computeExportEstimatePaise, normalizeCurrency } from "@/lib/money";

const CheckoutSchema = z.object({
  destinationCountry: z.string().min(2).max(60),
  destinationCity: z.string().min(2).max(60),
  shippingAddressSummary: z.string().min(5).max(200),
  currencyDisplay: z.string().default("INR"),
  notes: z.string().max(400).optional(),
  directItem: z
    .object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(10),
      variantLabel: z.string().max(60).optional().nullable(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to place a demonstration order." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = CheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid checkout input." }, { status: 400 });
  }

  const db = await getDb();

  try {
    const createdOrder = await db.transaction(async (tx) => {
      const requestedLines: Array<{ productId: string; quantity: number; variantLabel: string | null }> = [];

      if (parsed.data.directItem) {
        requestedLines.push({
          productId: parsed.data.directItem.productId,
          quantity: parsed.data.directItem.quantity,
          variantLabel: parsed.data.directItem.variantLabel ?? null,
        });
      } else {
        const bag = await tx.select().from(cartItems).where(eq(cartItems.userId, user.id));
        for (const b of bag) {
          requestedLines.push({
            productId: b.productId,
            quantity: b.quantity,
            variantLabel: b.variantLabel ?? null,
          });
        }
      }

      if (requestedLines.length === 0) {
        throw new Error("EMPTY_BAG");
      }

      let subtotalPaise = 0;
      let maxLeadDays = 5;
      const lineSnapshots: Array<{
        productId: string;
        variantLabel: string | null;
        titleSnapshot: string;
        quantity: number;
        unitPricePaise: number;
        lineTotalPaise: number;
      }> = [];

      for (const line of requestedLines) {
        const [prod] = await tx.select().from(products).where(eq(products.id, line.productId)).limit(1);
        if (!prod || !prod.isPublished || prod.isDeleted) {
          throw new Error(`PRODUCT_MISSING:${line.productId}`);
        }
        if (prod.stockQty < line.quantity) {
          throw new Error(`OUT_OF_STOCK:${prod.nameEn}`);
        }

        const updatedStock = await tx
          .update(products)
          .set({ stockQty: sql`${products.stockQty} - ${line.quantity}`, updatedAt: new Date() })
          .where(sql`${products.id} = ${prod.id} AND ${products.stockQty} >= ${line.quantity}`)
          .returning({ id: products.id });

        if (updatedStock.length === 0) {
          throw new Error(`OUT_OF_STOCK:${prod.nameEn}`);
        }

        const lineTotal = prod.retailPricePaise * line.quantity;
        subtotalPaise += lineTotal;
        maxLeadDays = Math.max(maxLeadDays, prod.leadTimeDays);
        lineSnapshots.push({
          productId: prod.id,
          variantLabel: line.variantLabel,
          titleSnapshot: prod.nameEn,
          quantity: line.quantity,
          unitPricePaise: prod.retailPricePaise,
          lineTotalPaise: lineTotal,
        });
      }

      const estimate = computeExportEstimatePaise(subtotalPaise, parsed.data.destinationCountry);
      const orderId = `ord-${crypto.randomUUID()}`;
      const orderNumber = `TA-2026-${String(Math.floor(2000 + Math.random() * 7999))}`;
      const estDispatch = format(addDays(new Date(), maxLeadDays + 2), "yyyy-MM-dd");

      await tx.insert(orders).values({
        id: orderId,
        orderNumber,
        buyerUserId: user.id,
        orderType: "RETAIL",
        status: "REQUESTED",
        destinationCountry: parsed.data.destinationCountry.trim(),
        destinationCity: parsed.data.destinationCity.trim(),
        shippingAddressSummary: parsed.data.shippingAddressSummary.trim(),
        currencyDisplay: normalizeCurrency(parsed.data.currencyDisplay),
        merchandiseSubtotalPaise: subtotalPaise,
        estimatedShippingPaise: estimate.shippingPaise,
        estimatedTaxDutiesPaise: estimate.dutiesTaxPaise,
        totalPayablePaise: estimate.totalPaise,
        estimatedDispatchDate: estDispatch,
        exportEnquiryFlag: estimate.isExport,
        notes: parsed.data.notes?.trim() || null,
        isSimulatedPayment: true,
        isDemoRecord: user.isDemoAccount,
      });

      for (const ls of lineSnapshots) {
        await tx.insert(orderItems).values({
          id: `oi-${crypto.randomUUID()}`,
          orderId,
          ...ls,
        });
      }

      await tx.insert(payments).values({
        id: `pay-${crypto.randomUUID()}`,
        orderId,
        amountPaise: estimate.totalPaise,
        currency: "INR",
        status: "SIMULATED_CAPTURED",
        provider: "DEMO_LEDGER",
        referenceCode: `DEMO-SIM-${orderNumber}`,
      });

      await tx.insert(shipments).values({
        id: `shp-${crypto.randomUUID()}`,
        orderId,
        carrier: estimate.isExport ? "Indicative Export Courier (Demo)" : "Indicative Domestic Parcel (Demo)",
        incoterm: estimate.isExport ? "DAP" : "DOMESTIC",
        originCity: "Lucknow, IN",
        destinationCity: parsed.data.destinationCity.trim(),
        destinationCountry: parsed.data.destinationCountry.trim(),
        status: "PREPARING",
      });

      await tx.insert(productionUpdates).values({
        id: `pu-${crypto.randomUUID()}`,
        orderId,
        actorUserId: user.id,
        previousStage: "DRAFT",
        newStage: "REQUESTED",
        unitsCompletedDelta: 0,
        notes: "Simulated demonstration checkout submitted. No real charge was processed.",
      });

      if (!parsed.data.directItem) {
        await tx.delete(cartItems).where(eq(cartItems.userId, user.id));
      }

      await tx.insert(auditLogs).values({
        id: `aud-${crypto.randomUUID()}`,
        actorUserId: user.id,
        action: "CREATE_DEMO_ORDER",
        entityType: "ORDER",
        entityId: orderId,
        metadata: { orderNumber, totalPaise: estimate.totalPaise, simulated: true },
      });

      return { id: orderId, orderNumber, totalPaise: estimate.totalPaise, disclaimer: estimate.disclaimer };
    });

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Checkout failed";
    if (msg === "EMPTY_BAG") {
      return NextResponse.json({ error: "Your shopping bag is empty." }, { status: 400 });
    }
    if (msg.startsWith("OUT_OF_STOCK:")) {
      return NextResponse.json({ error: `Insufficient stock for ${msg.split(":")[1]}.` }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
