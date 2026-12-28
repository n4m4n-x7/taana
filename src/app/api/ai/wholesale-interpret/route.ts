import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { interpretWholesaleRequest } from "@/lib/gemini";

const Schema = z.object({
  prompt: z.string().min(5).max(1500),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a wholesale request." }, { status: 400 });
  const result = await interpretWholesaleRequest(parsed.data.prompt);
  return NextResponse.json(result, { status: result.status === "ok" ? 200 : result.status === "unavailable" ? 503 : 502 });
}
