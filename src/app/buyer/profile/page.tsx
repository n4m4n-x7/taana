import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { BUYER_NAV } from "@/lib/workspace-nav";

export default async function BuyerProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/buyer/profile");
  const db = await getDb();
  const [prof] = await db.select().from(profiles).where(eq(profiles.userId, user.id)).limit(1);

  return (
    <WorkspaceShell
      title="Buyer profile"
      subtitle="Private account preferences stored separately from public Craft Passport records."
      roleLabel="Buyer"
      user={user}
      navItems={BUYER_NAV}
      currentPath="/buyer/profile"
    >
      <dl className="max-w-xl divide-y divide-border-stone rounded-[8px] border border-border-stone bg-white text-sm">
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Name</dt>
          <dd className="font-medium text-ink">{user.name}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Email</dt>
          <dd className="text-charcoal">{user.email}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Organisation</dt>
          <dd className="text-charcoal">{prof?.companyName ?? "—"}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Location</dt>
          <dd className="text-charcoal">{prof?.city ? `${prof.city}, ` : ""}{prof?.country ?? "India"}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Preferred currency</dt>
          <dd className="text-charcoal">{user.preferredCurrency}</dd>
        </div>
      </dl>
    </WorkspaceShell>
  );
}
