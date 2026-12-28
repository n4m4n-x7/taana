import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { translateArtisanMessage } from "@/lib/gemini";

const Schema = z.object({
  text: z.string().min(2).max(1500),
  targetLanguage: z.enum(["en", "hi"]),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid message." }, { status: 400 });
  const result = await translateArtisanMessage(parsed.data.text, parsed.data.targetLanguage);
  return NextResponse.json(result, { status: result.status === "ok" ? 200 : result.status === "unavailable" ? 503 : 502 });
}
