import { redirect } from "next/navigation";
import { inArray } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { orderAllocations } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { formatInrExact } from "@/lib/money";

export default async function ArtisanEarningsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/earnings");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const wsIds = user.role === "ADMIN" || user.role === "COOPERATIVE" ? null : user.workshopIds;
  const allocs = await db
    .select()
    .from(orderAllocations)
    .where(wsIds && wsIds.length > 0 ? inArray(orderAllocations.workshopId, wsIds) : undefined);

  const committedTotal = allocs
    .filter((a) => !["DECLINED", "CANCELLED", "PENDING_ACCEPTANCE"].includes(a.status))
    .reduce((s, a) => s + a.allocatedUnits * a.unitPricePaise, 0);
  const completedEst = allocs.reduce((s, a) => s + a.completedUnits * a.unitPricePaise, 0);
  const dict = await getDictionary(locale);

  return (
    <WorkspaceShell
      title={dict.artisan.earnings}
      subtitle={
        locale === "hi"
          ? "सभी आंकड़े डेमो डेटाबेस आवंटन से हैं — वास्तविक बैंक भुगतान नहीं।"
          : "All payout values are computed from demonstration allocation records (no real bank transfers)."
      }
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/earnings"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl">
        <div className="rounded-[10px] border border-border-stone bg-white p-6">
          <p className="text-sm text-subdued">{locale === "hi" ? "स्वीकृत कार्य मूल्य" : "Committed allocation value"}</p>
          <p className="font-serif text-4xl text-ink tabular-nums mt-1">{formatInrExact(committedTotal)}</p>
        </div>
        <div className="rounded-[10px] border border-border-stone bg-white p-6">
          <p className="text-sm text-subdued">{locale === "hi" ? "पूर्ण पीस का अनुमानित मूल्य" : "Earned value (completed pcs)"}</p>
          <p className="font-serif text-4xl text-forest tabular-nums mt-1">{formatInrExact(completedEst)}</p>
        </div>
      </div>
    </WorkspaceShell>
  );
}
