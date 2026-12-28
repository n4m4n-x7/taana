import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { craftPassports, verificationRequests, workshops } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ADMIN_NAV } from "@/lib/workspace-nav";
import { TrustBadge } from "@/components/ui/trust-badge";
import { VerificationDecisionClient } from "@/features/cooperative/verification-decision-client";
import { RevokePassportClient } from "@/features/admin/revoke-passport-client";

export default async function AdminVerificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/verifications");
  if (!hasRole(user, ["REVIEWER", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const [requests, passports] = await Promise.all([
    db
      .select({
        req: verificationRequests,
        passportPublicId: craftPassports.publicId,
        currentTrust: craftPassports.trustStatus,
        workshopNameEn: workshops.nameEn,
      })
      .from(verificationRequests)
      .innerJoin(craftPassports, eq(verificationRequests.passportId, craftPassports.id))
      .innerJoin(workshops, eq(verificationRequests.workshopId, workshops.id))
      .orderBy(desc(verificationRequests.createdAt)),
    db.select().from(craftPassports).orderBy(desc(craftPassports.updatedAt)).limit(12),
  ]);

  return (
    <WorkspaceShell
      title="Craft Passport verifications"
      subtitle="Approve evidence upgrades or revoke compromised identifiers with full append-only audit preservation."
      roleLabel={user.role === "ADMIN" ? "Administrator" : "Reviewer"}
      user={user}
      navItems={ADMIN_NAV}
      currentPath="/admin/verifications"
    >
      <div className="space-y-10">
        <div className="space-y-4">
          <h2 className="font-serif text-2xl text-ink">Verification queue</h2>
          {requests.map(({ req, passportPublicId, currentTrust, workshopNameEn }) => (
            <div key={req.id} className="rounded-[8px] border border-border-stone bg-white p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/passport/${passportPublicId}`} className="font-mono text-sm font-semibold text-forest hover:underline">
                    {passportPublicId}
                  </Link>
                  <p className="text-sm font-medium text-ink">{workshopNameEn}</p>
                  <p className="text-xs text-subdued mt-1">{req.submissionNotes}</p>
                </div>
                <TrustBadge status={currentTrust} compact />
              </div>
              {["PENDING", "UNDER_REVIEW"].includes(req.status) && (
                <VerificationDecisionClient requestId={req.id} />
              )}
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="font-serif text-2xl text-ink">Recent Craft Passports</h2>
          <div className="divide-y divide-border-stone rounded-[8px] border border-border-stone bg-white">
            {passports.map((p) => (
              <div key={p.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link href={`/passport/${p.publicId}`} className="font-mono text-xs font-semibold text-forest hover:underline">
                      {p.publicId}
                    </Link>
                    <p className="text-xs text-subdued">{p.craftNameSnapshot} · {p.makerPublicNameSnapshot}</p>
                  </div>
                  <TrustBadge status={p.trustStatus} compact />
                </div>
                {!p.isRevoked && <RevokePassportClient publicId={p.publicId} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
