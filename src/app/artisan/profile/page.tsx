import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { artisans, workshops } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";

export default async function ArtisanProfileWorkspacePage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/profile");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const [art] = user.artisanId
    ? await db.select().from(artisans).where(eq(artisans.id, user.artisanId)).limit(1)
    : [];
  const [ws] = user.workshopIds[0]
    ? await db.select().from(workshops).where(eq(workshops.id, user.workshopIds[0])).limit(1)
    : [];

  const dict = await getDictionary(locale);

  return (
    <WorkspaceShell
      title={dict.artisan.profile}
      subtitle={locale === "hi" ? "सार्वजनिक सहमति और कार्यशाला विवरण।" : "Public consent controls keep personal contact details off QR tags."}
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/profile"
    >
      <dl className="max-w-xl divide-y divide-border-stone rounded-[8px] border border-border-stone bg-white text-sm">
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Public name</dt>
          <dd className="font-medium text-ink">{art?.publicName ?? user.name}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Public display consent</dt>
          <dd className="text-forest font-medium">{art?.publicDisplayConsent ? "Consented" : "Collective only"}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Workshop</dt>
          <dd className="text-charcoal">{ws?.nameEn ?? "—"}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Public locality</dt>
          <dd className="text-charcoal">{ws?.localityPublic ?? "—"}</dd>
        </div>
        <div className="p-4 flex justify-between gap-4">
          <dt className="text-subdued">Private phone / address</dt>
          <dd className="text-subdued">Protected — never shown on public QR</dd>
        </div>
      </dl>
    </WorkspaceShell>
  );
}
