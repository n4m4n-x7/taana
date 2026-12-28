import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/db";
import { wholesaleRequests } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { BUYER_NAV } from "@/lib/workspace-nav";
import { formatShortDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default async function BuyerQuotesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/buyer/quotes");
  const db = await getDb();
  const rows = await db
    .select()
    .from(wholesaleRequests)
    .where(eq(wholesaleRequests.buyerUserId, user.id))
    .orderBy(desc(wholesaleRequests.createdAt));

  return (
    <WorkspaceShell
      title="Wholesale requests & quotes"
      subtitle="Monitor capacity checks, shortfall advisories, and allocated workshop schedules."
      roleLabel="Buyer"
      user={user}
      navItems={BUYER_NAV}
      currentPath="/buyer/quotes"
      action={
        <Button asChild size="sm">
          <Link href="/wholesale">New brief</Link>
        </Button>
      }
    >
      <div className="divide-y divide-border-stone border-t border-b border-border-stone">
        {rows.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-subdued">No wholesale briefs submitted yet.</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/wholesale">Create wholesale brief</Link>
            </Button>
          </div>
        ) : (
          rows.map((r) => (
            <Link
              key={r.id}
              href={`/buyer/quotes/${r.id}`}
              className="flex flex-wrap items-center justify-between gap-4 py-5 hover:bg-linen/35 -mx-2 px-2 transition-colors"
            >
              <div>
                <p className="font-mono text-xs font-medium text-forest">{r.requestCode}</p>
                <p className="font-medium text-ink mt-0.5">{r.title}</p>
                <p className="text-xs text-subdued mt-0.5 tabular-nums">
                  {r.quantity} pcs · {r.requiredMaterial} · Needed by {formatShortDate(r.requestedByDate)}
                </p>
              </div>
              <span className="text-xs text-ink border-b border-border-stone pb-0.5">
                {r.status.replace(/_/g, " ")}
              </span>
            </Link>
          ))
        )}
      </div>
    </WorkspaceShell>
  );
}
