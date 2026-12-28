import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { craftPassports, verificationRequests, workshops } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { COOP_NAV } from "@/lib/workspace-nav";
import { TrustBadge } from "@/components/ui/trust-badge";
import { VerificationDecisionClient } from "@/features/cooperative/verification-decision-client";

export default async function CooperativeVerificationPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/cooperative/verification");
  if (!hasRole(user, ["COOPERATIVE", "ADMIN", "REVIEWER"])) redirect("/demo");

  const db = await getDb();
  const rows = await db
    .select({
      req: verificationRequests,
      passportPublicId: craftPassports.publicId,
      currentTrust: craftPassports.trustStatus,
      workshopNameEn: workshops.nameEn,
    })
    .from(verificationRequests)
    .innerJoin(craftPassports, eq(verificationRequests.passportId, craftPassports.id))
    .innerJoin(workshops, eq(verificationRequests.workshopId, workshops.id))
    .orderBy(desc(verificationRequests.createdAt));

  return (
    <WorkspaceShell
      title="Verification desk"
      subtitle="Review workshop evidence submissions before upgrading Craft Passport trust states."
      roleLabel="Cooperative Manager"
      user={user}
      navItems={COOP_NAV}
      currentPath="/cooperative/verification"
    >
      <div className="space-y-4">
        {rows.map(({ req, passportPublicId, currentTrust, workshopNameEn }) => (
          <div key={req.id} className="rounded-[8px] border border-border-stone bg-white p-6 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/passport/${passportPublicId}`} className="font-mono text-sm font-semibold text-forest hover:underline">
                  {passportPublicId}
                </Link>
                <p className="text-sm font-medium text-ink mt-0.5">{workshopNameEn}</p>
                <p className="text-xs text-subdued mt-1">{req.submissionNotes}</p>
              </div>
              <div className="flex items-center gap-2">
                <TrustBadge status={currentTrust} compact />
                <span className="text-xs bg-linen px-2 py-1 rounded-[4px]">{req.status}</span>
              </div>
            </div>
            {(req.status === "PENDING" || req.status === "UNDER_REVIEW") ? (
              <VerificationDecisionClient requestId={req.id} />
            ) : (
              req.reviewerNotes && <p className="text-xs text-subdued pt-2 border-t border-border-stone/70">Decision note: {req.reviewerNotes}</p>
            )}
          </div>
        ))}
      </div>
    </WorkspaceShell>
  );
}
