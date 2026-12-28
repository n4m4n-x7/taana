import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { generateListingDraft } from "@/lib/gemini";

const Schema = z.object({
  input: z.string().min(3).max(1200),
  districtHint: z.string().max(60).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a short product description in Hindi or English." }, { status: 400 });
  }

  const result = await generateListingDraft(parsed.data.input, parsed.data.districtHint);
  return NextResponse.json(result, { status: result.status === "ok" ? 200 : result.status === "unavailable" ? 503 : 502 });
}
