import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { workshopCapacity } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { CapacityEditorClient } from "@/features/artisan/capacity-editor-client";

export default async function ArtisanCapacityPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/capacity");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const wsId = user.workshopIds[0] ?? "ws-lko-nazaakat";
  const db = await getDb();
  const slots = await db
    .select()
    .from(workshopCapacity)
    .where(eq(workshopCapacity.workshopId, wsId))
    .orderBy(asc(workshopCapacity.weekStart))
    .limit(8);

  const dict = await getDictionary(locale);

  return (
    <WorkspaceShell
      title={dict.artisan.capacity}
      subtitle={
        locale === "hi"
          ? "हर सप्ताह कितने पीस बना सकते हैं, यहां अपडेट करें। पहले से बुक पीस से कम नहीं कर सकते।"
          : "Adjust your weekly piece capacity. Committed reservations are protected automatically."
      }
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/capacity"
    >
      <div className="max-w-3xl">
        <CapacityEditorClient workshopId={wsId} slots={slots} locale={locale} />
      </div>
    </WorkspaceShell>
  );
}
