import { redirect } from "next/navigation";
import { desc, eq, inArray } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { orderAllocations, wholesaleRequests, workshops } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { formatInrExact } from "@/lib/money";
import { formatShortDate } from "@/lib/utils";
import { AllocationResponseClient } from "@/features/artisan/allocation-response-client";

export default async function ArtisanRequestsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/requests");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const dict = await getDictionary(locale);
  const db = await getDb();
  const wsIds = user.role === "ADMIN" || user.role === "COOPERATIVE" ? null : user.workshopIds;

  const rows = await db
    .select({
      allocation: orderAllocations,
      workshopNameEn: workshops.nameEn,
      requestCode: wholesaleRequests.requestCode,
      requestTitle: wholesaleRequests.title,
      buyerOrganisation: wholesaleRequests.buyerOrganisation,
      destinationCity: wholesaleRequests.destinationCity,
    })
    .from(orderAllocations)
    .innerJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
    .innerJoin(wholesaleRequests, eq(orderAllocations.wholesaleRequestId, wholesaleRequests.id))
    .where(wsIds && wsIds.length > 0 ? inArray(orderAllocations.workshopId, wsIds) : undefined)
    .orderBy(desc(orderAllocations.createdAt));

  return (
    <WorkspaceShell
      title={dict.artisan.newRequests}
      subtitle={
        locale === "hi"
          ? "स्वीकार करने पर कार्यशाला की क्षमता स्वतः सुरक्षित हो जाती है।"
          : "Accepting a proposal transactionally reserves your weekly workshop capacity."
      }
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/requests"
    >
      <div className="space-y-5 max-w-3xl">
        {rows.length === 0 ? (
          <p className="rounded-[8px] border border-border-stone bg-white p-8 text-sm text-subdued">
            {locale === "hi" ? "अभी कोई नया प्रस्ताव नहीं है।" : "No proposals waiting right now."}
          </p>
        ) : (
          rows.map(({ allocation, workshopNameEn, requestCode, requestTitle, buyerOrganisation, destinationCity }) => {
            const actionable = ["PROPOSED", "PENDING_ACCEPTANCE", "COUNTERED"].includes(allocation.status);
            return (
              <div key={allocation.id} className="rounded-[10px] border border-border-stone bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-forest">{requestCode}</p>
                    <h2 className="font-serif text-2xl text-ink mt-0.5">{requestTitle}</h2>
                    <p className="text-xs text-subdued mt-0.5">
                      {buyerOrganisation} ({destinationCity}) · {workshopNameEn}
                    </p>
                  </div>
                  <span className="text-xs bg-linen border border-border-stone px-2.5 py-1 rounded-[6px]">
                    {allocation.status.replace(/_/g, " ")}
                  </span>
                </div>
                <dl className="grid grid-cols-3 gap-4 text-sm pt-2 border-t border-border-stone/70">
                  <div>
                    <dt className="text-xs text-subdued">{locale === "hi" ? "पीस संख्या" : "Assigned qty"}</dt>
                    <dd className="font-semibold text-ink tabular-nums">{allocation.allocatedUnits} pcs</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subdued">{locale === "hi" ? "प्रति पीस कीमत" : "Unit price"}</dt>
                    <dd className="font-semibold text-ink tabular-nums">{formatInrExact(allocation.unitPricePaise)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subdued">{locale === "hi" ? "अंतिम तिथि" : "Due date"}</dt>
                    <dd className="font-medium text-ink">{formatShortDate(allocation.estimatedCompletionDate, locale)}</dd>
                  </div>
                </dl>
                {actionable && (
                  <AllocationResponseClient
                    allocationId={allocation.id}
                    defaultUnitPriceInr={Math.round(allocation.unitPricePaise / 100)}
                    locale={locale}
                  />
                )}
              </div>
            );
          })
        )}
      </div>
    </WorkspaceShell>
  );
}
