import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { LOCALE_COOKIE_NAME, setSessionCookie } from "@/lib/auth";
import type { UserRole } from "@/lib/order-lifecycle";

/**
 * Isolated demonstration role switcher for hackathon judges on /demo.
 * STRICTLY excludes ADMIN — only maps to fictional sample accounts flagged isDemoAccount=true.
 */
const DEMO_ROLE_USER_MAP: Record<string, { email: string; redirect: string; defaultLocale: string }> = {
  buyer: { email: "buyer@demo.taana.in", redirect: "/buyer", defaultLocale: "en" },
  artisan: { email: "artisan@demo.taana.in", redirect: "/artisan", defaultLocale: "hi" },
  cooperative: { email: "coop@demo.taana.in", redirect: "/cooperative", defaultLocale: "en" },
  reviewer: { email: "reviewer@demo.taana.in", redirect: "/admin/verifications", defaultLocale: "en" },
};

const DemoSchema = z.object({
  demoRole: z.enum(["buyer", "artisan", "cooperative", "reviewer"]),
  switchLocale: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = DemoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid demonstration role." }, { status: 400 });
  }

  const target = DEMO_ROLE_USER_MAP[parsed.data.demoRole];
  const db = await getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, target.email))
    .limit(1);

  if (!user || !user.isDemoAccount) {
    return NextResponse.json(
      { error: "Demo account not available. Run the database seed script first." },
      { status: 404 }
    );
  }

  await setSessionCookie({
    sub: user.id,
    role: user.role as UserRole,
    email: user.email,
    demo: true,
  });

  if (parsed.data.switchLocale !== false) {
    const store = await cookies();
    store.set(LOCALE_COOKIE_NAME, target.defaultLocale, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return NextResponse.json({
    ok: true,
    redirect: target.redirect,
    user: { id: user.id, name: user.name, role: user.role, isDemoAccount: true },
  });
}
