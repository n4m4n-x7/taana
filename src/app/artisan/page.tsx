import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { orderAllocations, products, workshops } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { Button } from "@/components/ui/button";
import { formatInrExact } from "@/lib/money";
import { formatShortDate } from "@/lib/utils";
import { TranslateHelperClient } from "@/features/artisan/translate-helper-client";

export default async function ArtisanHomePage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const dict = await getDictionary(locale);
  const db = await getDb();
  const wsIds = user.workshopIds.length > 0 ? user.workshopIds : ["ws-lko-nazaakat"];

  const [wsRows, pendingAllocs, activeAllocs, prodRows] = await Promise.all([
    db.select().from(workshops).where(inArray(workshops.id, wsIds)),
    db
      .select()
      .from(orderAllocations)
      .where(and(inArray(orderAllocations.workshopId, wsIds), eq(orderAllocations.status, "PENDING_ACCEPTANCE"))),
    db
      .select()
      .from(orderAllocations)
      .where(and(inArray(orderAllocations.workshopId, wsIds), inArray(orderAllocations.status, ["ACCEPTED", "IN_PRODUCTION", "QUALITY_CHECK"]))),
    db.select({ id: products.id }).from(products).where(inArray(products.workshopId, wsIds)),
  ]);

  const expectedPayoutPaise = activeAllocs.reduce(
    (sum, a) => sum + a.allocatedUnits * a.unitPricePaise,
    0
  );
  const nextDeadline = activeAllocs
    .map((a) => a.estimatedCompletionDate)
    .sort()
    .at(0);

  return (
    <WorkspaceShell
      title={locale === "hi" ? `नमस्ते, ${user.name}` : `Welcome, ${user.name}`}
      subtitle={wsRows[0] ? `${locale === "hi" ? wsRows[0].nameHi : wsRows[0].nameEn} · ${wsRows[0].localityPublic}` : dict.artisan.hindiHelper}
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan"
      action={
        <Button asChild size="touch">
          <Link href="/artisan/products/new">
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            {dict.artisan.addProduct}
          </Link>
        </Button>
      }
    >
      <div className="space-y-12 max-w-3xl">
        {/* Hairline ledger rows — calm, fast, legible on lower-end Android phones */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl text-ink">{dict.artisan.todayAttention}</h2>
          <div className="border-t border-b border-ink/20 divide-y divide-border-stone">
            <Link
              href="/artisan/requests"
              className="flex items-center justify-between gap-6 py-6 group hover:bg-linen/40 -mx-3 px-3 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm sm:text-base font-medium text-ink group-hover:text-forest transition-colors">
                  {dict.artisan.arrivedOrders}
                </p>
                <p className="text-xs text-subdued">
                  {locale === "hi" ? "प्रस्ताव देखें व स्वीकार करें" : "Review and accept proposals"}
                </p>
              </div>
              <span className="text-4xl sm:text-5xl text-terracotta tabular-nums shrink-0 leading-none">
                {pendingAllocs.length}
              </span>
            </Link>

            <Link
              href="/artisan/orders"
              className="flex items-center justify-between gap-6 py-6 group hover:bg-linen/40 -mx-3 px-3 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm sm:text-base font-medium text-ink group-hover:text-forest transition-colors">
                  {dict.artisan.upcomingDeadlines}
                </p>
                <p className="text-xs text-subdued">
                  {activeAllocs.length} {locale === "hi" ? "सक्रिय काम" : "active work orders"}
                </p>
              </div>
              <span className="text-xl sm:text-2xl text-ink tabular-nums shrink-0 text-right">
                {nextDeadline ? formatShortDate(nextDeadline, locale) : "—"}
              </span>
            </Link>

            <Link
              href="/artisan/earnings"
              className="flex items-center justify-between gap-6 py-6 group hover:bg-linen/40 -mx-3 px-3 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm sm:text-base font-medium text-ink group-hover:text-forest transition-colors">
                  {dict.artisan.expectedPayments}
                </p>
                <p className="text-xs text-subdued">
                  {locale === "hi" ? "डेमो लेज़र अनुमान" : "From active allocations (demo)"}
                </p>
              </div>
              <span className="text-2xl sm:text-3xl text-forest tabular-nums shrink-0">
                {formatInrExact(expectedPayoutPaise)}
              </span>
            </Link>

            <Link
              href="/artisan/passports"
              className="flex items-center justify-between gap-6 py-6 group hover:bg-linen/40 -mx-3 px-3 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm sm:text-base font-medium text-ink group-hover:text-forest transition-colors">
                  {dict.artisan.passports}
                </p>
                <p className="text-xs text-subdued">{dict.artisan.downloadQr}</p>
              </div>
              <span className="text-3xl sm:text-4xl text-ink tabular-nums shrink-0 leading-none">
                {prodRows.length}
              </span>
            </Link>
          </div>
        </section>

        <div className="flex flex-wrap gap-4">
          <Button asChild size="touch" variant="outline">
            <Link href="/artisan/capacity">{dict.artisan.capacity}</Link>
          </Button>
          <Button asChild size="touch" variant="subtle">
            <Link href="/artisan/products">{dict.artisan.myProducts}</Link>
          </Button>
        </div>

        <TranslateHelperClient locale={locale} />
      </div>
    </WorkspaceShell>
  );
}
