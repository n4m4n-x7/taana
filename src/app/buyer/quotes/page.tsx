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
      <div className="divide-y divide-border-stone rounded-[8px] border border-border-stone bg-white">
        {rows.length === 0 ? (
          <p className="p-8 text-sm text-subdued">No wholesale briefs submitted yet.</p>
        ) : (
          rows.map((r) => (
            <Link
              key={r.id}
              href={`/buyer/quotes/${r.id}`}
              className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-linen/40"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-forest">{r.requestCode}</p>
                <p className="font-medium text-ink mt-0.5">{r.title}</p>
                <p className="text-xs text-subdued">
                  {r.quantity} pcs · {r.requiredMaterial} · Needed by {formatShortDate(r.requestedByDate)}
                </p>
              </div>
              <span className="text-xs bg-ivory border border-border-stone px-2.5 py-1 rounded-[6px]">
                {r.status.replace(/_/g, " ")}
              </span>
            </Link>
          ))
        )}
      </div>
    </WorkspaceShell>
  );
}
