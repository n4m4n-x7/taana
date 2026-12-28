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
      <div className="divide-y divide-border-stone border-t border-b border-border-stone">
        {rows.map(({ req, passportPublicId, currentTrust, workshopNameEn }) => (
          <div key={req.id} className="py-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <Link href={`/passport/${passportPublicId}`} className="font-mono text-xs text-forest hover:underline">
                  {passportPublicId}
                </Link>
                <p className="text-base font-medium text-ink">{workshopNameEn}</p>
                <p className="text-xs text-subdued leading-relaxed">{req.submissionNotes}</p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <TrustBadge status={currentTrust} compact />
                <span className="text-[11px] font-medium text-ink border-b border-border-stone pb-0.5">
                  {req.status.replace(/_/g, " ")}
                </span>
              </div>
            </div>
            {(req.status === "PENDING" || req.status === "UNDER_REVIEW") ? (
              <VerificationDecisionClient requestId={req.id} />
            ) : (
              req.reviewerNotes && (
                <p className="text-xs text-subdued border-l-2 border-border-stone pl-3 py-0.5">
                  Decision note: {req.reviewerNotes}
                </p>
              )
            )}
          </div>
        ))}
      </div>
    </WorkspaceShell>
  );
}
