import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { wholesaleRequests } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { COOP_NAV } from "@/lib/workspace-nav";
import { AllocationDeskClient } from "@/features/cooperative/allocation-desk-client";

export default async function CooperativeAllocationPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/cooperative/allocation");
  if (!hasRole(user, ["COOPERATIVE", "ADMIN", "REVIEWER"])) redirect("/demo");

  const db = await getDb();
  const requests = await db.select().from(wholesaleRequests).orderBy(desc(wholesaleRequests.createdAt));

  return (
    <WorkspaceShell
      title="Wholesale allocation engine"
      subtitle="Run deterministic capacity matching across eligible workshops, adjust shares, and dispatch acceptance requests."
      roleLabel="Cooperative Manager"
      user={user}
      navItems={COOP_NAV}
      currentPath="/cooperative/allocation"
    >
      <AllocationDeskClient requests={requests} />
    </WorkspaceShell>
  );
}
