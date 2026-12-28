import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { qrScanEvents } from "@/db/schema";
import { getPublicPassport } from "@/server/queries";

function extractPublicId(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/\/passport\/([A-Za-z0-9\-]+)/i);
  if (match && match[1]) return match[1].toUpperCase();
  return trimmed.toUpperCase();
}

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("code") ?? "";
  const method = req.nextUrl.searchParams.get("method") === "CAMERA" ? "CAMERA" : "MANUAL";
  if (!raw.trim()) {
    return NextResponse.json({ error: "Enter a Craft Passport ID or scan a QR code." }, { status: 400 });
  }

  const publicId = extractPublicId(raw);
  const record = await getPublicPassport(publicId);
  const db = await getDb();

  if (!record) {
    await db.insert(qrScanEvents).values({
      id: `scan-${crypto.randomUUID()}`,
      queriedPublicId: publicId.slice(0, 80),
      passportId: null,
      method,
      outcome: "UNKNOWN",
      isSuspiciousReport: false,
      userAgentSummary: (req.headers.get("user-agent") ?? "").slice(0, 120),
    });

    return NextResponse.json({
      found: false,
      publicId,
      outcome: "UNKNOWN",
      message: "No record matches this identifier. It may be mistyped, unregistered, or not issued by a participating workshop.",
    });
  }

  const trust = record.passport.trustStatus;
  const outcome = record.passport.isRevoked
    ? "REVOKED"
    : trust === "INDEPENDENTLY_VERIFIED"
      ? "VALID_VERIFIED"
      : trust === "COOPERATIVE_REVIEWED"
        ? "VALID_REVIEWED"
        : trust === "UNDER_REVIEW"
          ? "UNDER_REVIEW"
          : "VALID_SELF_DECLARED";

  await db.insert(qrScanEvents).values({
    id: `scan-${crypto.randomUUID()}`,
    queriedPublicId: publicId,
    passportId: record.passport.id,
    method,
    outcome,
    isSuspiciousReport: false,
    userAgentSummary: (req.headers.get("user-agent") ?? "").slice(0, 120),
  });

  return NextResponse.json({
    found: true,
    publicId,
    outcome,
    passport: record.passport,
    integrity: record.integrity,
    eventCount: record.events.length,
  });
}
