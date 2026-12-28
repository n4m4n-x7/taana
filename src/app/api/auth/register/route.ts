import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { accounts, profiles, users } from "@/db/schema";
import { hashPassword, setSessionCookie } from "@/lib/auth";

const RegisterSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  password: z.string().min(8).max(100),
  role: z.enum(["BUYER", "ARTISAN"]).default("BUYER"),
  country: z.string().min(2).max(60).default("India"),
  city: z.string().max(60).optional(),
  companyName: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const db = await getDb();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const userId = `user-${crypto.randomUUID()}`;
  const passwordHash = await hashPassword(parsed.data.password);

  await db.insert(users).values({
    id: userId,
    email,
    name: parsed.data.name.trim(),
    passwordHash,
    role: parsed.data.role,
    isDemoAccount: false,
    preferredLocale: "en",
    preferredCurrency: parsed.data.country.toLowerCase().includes("kingdom") ? "GBP" : "INR",
  });

  await db.insert(accounts).values({
    id: `acc-${crypto.randomUUID()}`,
    userId,
    provider: "credentials",
    providerAccountId: email,
  });

  await db.insert(profiles).values({
    userId,
    country: parsed.data.country.trim(),
    city: parsed.data.city?.trim() || null,
    companyName: parsed.data.companyName?.trim() || null,
  });

  await setSessionCookie({
    sub: userId,
    role: parsed.data.role,
    email,
    demo: false,
  });

  return NextResponse.json(
    {
      user: {
        id: userId,
        name: parsed.data.name.trim(),
        email,
        role: parsed.data.role,
      },
    },
    { status: 201 }
  );
}
