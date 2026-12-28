import { NextRequest, NextResponse } from "next/server";
import { getPublicProducts } from "@/server/queries";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const maxPriceRaw = sp.get("maxPrice");
  const minPriceRaw = sp.get("minPrice");
  const leadRaw = sp.get("maxLeadTime");

  const data = await getPublicProducts({
    q: sp.get("q") ?? undefined,
    district: sp.get("district") ?? undefined,
    craft: sp.get("craft") ?? undefined,
    material: sp.get("material") ?? undefined,
    maxPriceInr: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    minPriceInr: minPriceRaw ? Number(minPriceRaw) : undefined,
    maxLeadTime: leadRaw ? Number(leadRaw) : undefined,
    wholesaleOnly: sp.get("wholesale") === "true",
    sort: sp.get("sort") ?? undefined,
    limit: sp.get("limit") ? Number(sp.get("limit")) : 24,
    offset: sp.get("offset") ? Number(sp.get("offset")) : 0,
  });

  return NextResponse.json(data);
}
