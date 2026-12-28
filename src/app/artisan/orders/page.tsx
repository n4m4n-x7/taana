import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, inArray } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { orderAllocations, orders } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { ORDER_STATUS_META } from "@/lib/order-lifecycle";
import { formatShortDate } from "@/lib/utils";

export default async function ArtisanOrdersPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/orders");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const dict = await getDictionary(locale);
  const db = await getDb();
  const wsIds = user.role === "ADMIN" || user.role === "COOPERATIVE" ? null : user.workshopIds;

  const allocs = await db
    .select({
      allocation: orderAllocations,
      orderNumber: orders.orderNumber,
      orderStatus: orders.status,
      destinationCity: orders.destinationCity,
      orderId: orders.id,
    })
    .from(orderAllocations)
    .innerJoin(orders, eq(orderAllocations.orderId, orders.id))
    .where(wsIds && wsIds.length > 0 ? inArray(orderAllocations.workshopId, wsIds) : undefined)
    .orderBy(desc(orderAllocations.updatedAt));

  return (
    <WorkspaceShell
      title={dict.artisan.myOrders}
      subtitle={locale === "hi" ? "हर ऑर्डर पर प्रगति और गुणवत्ता जांच दर्ज करें।" : "Tap any work order to update progress and completed units."}
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/orders"
    >
      <div className="space-y-4 max-w-3xl">
        {allocs.map(({ allocation, orderNumber, orderStatus, destinationCity, orderId }) => (
          <Link
            key={allocation.id}
            href={`/artisan/orders/${orderId}`}
            className="block rounded-[10px] border border-border-stone bg-white p-5 sm:p-6 hover:border-forest transition-colors space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-forest">{orderNumber}</span>
              <span className="text-xs bg-linen px-2.5 py-1 rounded-[6px]">
                {locale === "hi"
                  ? ORDER_STATUS_META[orderStatus]?.labelHi ?? orderStatus
                  : ORDER_STATUS_META[orderStatus]?.labelEn ?? orderStatus}
              </span>
            </div>
            <p className="text-base font-medium text-ink">
              {allocation.allocatedUnits} pcs · {destinationCity}
            </p>
            <p className="text-xs text-subdued tabular-nums">
              {locale === "hi"
                ? `पूरा हुआ: ${allocation.completedUnits} · जांच में: ${allocation.qualityReviewUnits} · अंतिम तिथि: ${formatShortDate(allocation.estimatedCompletionDate, locale)}`
                : `Completed: ${allocation.completedUnits} · QA: ${allocation.qualityReviewUnits} · Due: ${formatShortDate(allocation.estimatedCompletionDate, locale)}`}
            </p>
          </Link>
        ))}
      </div>
    </WorkspaceShell>
  );
}
