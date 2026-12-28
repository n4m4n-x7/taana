import { NextRequest, NextResponse } from "next/server";
import { getPublicProductBySlug } from "@/server/queries";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const result = await getPublicProductBySlug(slug);
  if (!result) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json(result);
}
