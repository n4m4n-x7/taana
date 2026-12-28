import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { ArrowRight, Plus, QrCode } from "lucide-react";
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
            <Plus className="h-4 w-4" />
            {dict.artisan.addProduct}
          </Link>
        </Button>
      }
    >
      <div className="space-y-8 max-w-4xl">
        {/* Four clear human questions — zero desktop chart clutter */}
        <div className="space-y-3">
          <h2 className="font-serif text-2xl sm:text-3xl text-ink">{dict.artisan.todayAttention}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/artisan/requests"
              className="rounded-[10px] border border-border-stone bg-white p-5 sm:p-6 hover:border-forest transition-colors space-y-2"
            >
              <p className="text-sm text-subdued">{dict.artisan.arrivedOrders}</p>
              <p className="font-serif text-5xl text-terracotta tabular-nums">{pendingAllocs.length}</p>
              <p className="text-xs font-medium text-forest inline-flex items-center gap-1">
                {locale === "hi" ? "प्रस्ताव देखें व स्वीकार करें" : "Review proposals"} <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </Link>

            <Link
              href="/artisan/orders"
              className="rounded-[10px] border border-border-stone bg-white p-5 sm:p-6 hover:border-forest transition-colors space-y-2"
            >
              <p className="text-sm text-subdued">{dict.artisan.upcomingDeadlines}</p>
              <p className="font-serif text-3xl text-ink mt-2">
                {nextDeadline ? formatShortDate(nextDeadline, locale) : "—"}
              </p>
              <p className="text-xs text-subdued">
                {activeAllocs.length} {locale === "hi" ? "सक्रिय काम" : "active work orders"}
              </p>
            </Link>

            <Link
              href="/artisan/earnings"
              className="rounded-[10px] border border-border-stone bg-white p-5 sm:p-6 hover:border-forest transition-colors space-y-2"
            >
              <p className="text-sm text-subdued">{dict.artisan.expectedPayments}</p>
              <p className="font-serif text-4xl text-forest tabular-nums">{formatInrExact(expectedPayoutPaise)}</p>
              <p className="text-xs text-subdued">
                {locale === "hi" ? "डेमो लेज़र अनुमान" : "From active allocations (demo)"}
              </p>
            </Link>

            <Link
              href="/artisan/passports"
              className="rounded-[10px] border border-border-stone bg-white p-5 sm:p-6 hover:border-forest transition-colors space-y-2"
            >
              <p className="text-sm text-subdued">{dict.artisan.passports}</p>
              <p className="font-serif text-4xl text-ink tabular-nums">{prodRows.length}</p>
              <p className="text-xs font-medium text-forest inline-flex items-center gap-1">
                <QrCode className="h-3.5 w-3.5" /> {dict.artisan.downloadQr}
              </p>
            </Link>
          </div>
        </div>

        {/* Large Mobile Quick Actions */}
        <div className="flex flex-wrap gap-3">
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
