import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users, workshopMembers, artisans } from "@/db/schema";
import { getAuthSecret } from "./config";
import type { UserRole } from "./order-lifecycle";

export const SESSION_COOKIE_NAME = "taana_session";
export const LOCALE_COOKIE_NAME = "taana_locale";
export const CURRENCY_COOKIE_NAME = "taana_currency";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isDemoAccount: boolean;
  preferredLocale: string;
  preferredCurrency: string;
  workshopIds: string[];
  artisanId: string | null;
}

interface TokenClaims {
  sub: string;
  role: UserRole;
  email: string;
  demo: boolean;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signSessionToken(claims: TokenClaims): Promise<string> {
  return new SignJWT({
    role: claims.role,
    email: claims.email,
    demo: claims.demo,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<TokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (typeof payload.sub !== "string" || typeof payload.role !== "string") return null;
    return {
      sub: payload.sub,
      role: payload.role as UserRole,
      email: String(payload.email ?? ""),
      demo: Boolean(payload.demo),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(claims: TokenClaims): Promise<void> {
  const token = await signSessionToken(claims);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const claims = await verifySessionToken(token);
  if (!claims) return null;

  const db = await getDb();
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      isDemoAccount: users.isDemoAccount,
      preferredLocale: users.preferredLocale,
      preferredCurrency: users.preferredCurrency,
    })
    .from(users)
    .where(eq(users.id, claims.sub))
    .limit(1);

  if (!user) return null;

  const memberships = await db
    .select({ workshopId: workshopMembers.workshopId })
    .from(workshopMembers)
    .where(eq(workshopMembers.userId, user.id));

  const [artisanRow] = await db
    .select({ id: artisans.id })
    .from(artisans)
    .where(eq(artisans.userId, user.id))
    .limit(1);

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
    isDemoAccount: user.isDemoAccount,
    preferredLocale: user.preferredLocale,
    preferredCurrency: user.preferredCurrency,
    workshopIds: memberships.map((m) => m.workshopId),
    artisanId: artisanRow?.id ?? null,
  };
}

export function hasRole(user: SessionUser | null, allowed: UserRole[]): boolean {
  if (!user) return false;
  return allowed.includes(user.role);
}

export function canManageWorkshop(user: SessionUser | null, workshopId: string): boolean {
  if (!user) return false;
  if (user.role === "ADMIN" || user.role === "COOPERATIVE") return true;
  return user.workshopIds.includes(workshopId);
}
