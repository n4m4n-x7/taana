import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { CURRENCY_COOKIE_NAME, LOCALE_COOKIE_NAME } from "@/lib/auth";

const Schema = z.object({
  locale: z.enum(["en", "hi"]).optional(),
  currency: z.enum(["INR", "GBP", "USD", "EUR"]).optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid locale or currency." }, { status: 400 });
  }
  const store = await cookies();
  if (parsed.data.locale) {
    store.set(LOCALE_COOKIE_NAME, parsed.data.locale, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
    });
  }
  if (parsed.data.currency) {
    store.set(CURRENCY_COOKIE_NAME, parsed.data.currency, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
    });
  }
  return NextResponse.json({ ok: true, ...parsed.data });
}
