import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { auditLogs, craftPassports, qrScanEvents } from "@/db/schema";

const ReportSchema = z.object({
  reason: z.string().min(5).max(500),
  reporterEmail: z.string().email().optional().or(z.literal("")),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ publicId: string }> }
) {
  const { publicId } = await context.params;
  const cleanId = publicId.trim().toUpperCase();
  const body = await req.json().catch(() => null);
  const parsed = ReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please briefly describe why this label looks suspicious." }, { status: 400 });
  }

  const db = await getDb();
  const [passport] = await db
    .select({ id: craftPassports.id })
    .from(craftPassports)
    .where(eq(craftPassports.publicId, cleanId))
    .limit(1);

  const scanId = `scan-${crypto.randomUUID()}`;
  await db.insert(qrScanEvents).values({
    id: scanId,
    queriedPublicId: cleanId,
    passportId: passport?.id ?? null,
    method: "MANUAL",
    outcome: "FLAGGED_SUSPICIOUS",
    isSuspiciousReport: true,
    reportReason: parsed.data.reason.trim(),
    reporterEmail: parsed.data.reporterEmail || null,
    userAgentSummary: (req.headers.get("user-agent") ?? "").slice(0, 120),
  });

  if (passport) {
    await db.insert(auditLogs).values({
      id: `aud-${crypto.randomUUID()}`,
      actorUserId: null,
      action: "SUSPICIOUS_SCAN_REPORTED",
      entityType: "CRAFT_PASSPORT",
      entityId: passport.id,
      metadata: { publicId: cleanId, scanId },
    });
  }

  return NextResponse.json({
    ok: true,
    reportId: scanId,
    message: "Thank you. This report has been logged for review without exposing any private artisan details.",
  });
}
