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

  const statusLabels: Record<string, { en: string; hi: string }> = {
    PROPOSED: { en: "Proposed", hi: "प्रस्तावित" },
    PENDING_ACCEPTANCE: { en: "Action needed", hi: "स्वीकृति बाकी" },
    COUNTERED: { en: "Counter sent", hi: "नई कीमत भेजी" },
    ACCEPTED: { en: "Accepted", hi: "स्वीकृत" },
    IN_PRODUCTION: { en: "In work", hi: "काम चालू" },
    QUALITY_CHECK: { en: "Quality check", hi: "गुणवत्ता जांच" },
    COMPLETED: { en: "Completed", hi: "पूरा हुआ" },
    DECLINED: { en: "Declined", hi: "अस्वीकृत" },
    CANCELLED: { en: "Cancelled", hi: "रद्द" },
  };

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
      <div className="divide-y divide-border-stone border-t border-b border-border-stone max-w-3xl">
        {rows.length === 0 ? (
          <p className="py-12 text-center text-sm text-subdued">
            {locale === "hi" ? "अभी कोई नया प्रस्ताव नहीं है।" : "No proposals waiting right now."}
          </p>
        ) : (
          rows.map(({ allocation, workshopNameEn, requestCode, requestTitle, buyerOrganisation, destinationCity }) => {
            const actionable = ["PROPOSED", "PENDING_ACCEPTANCE", "COUNTERED"].includes(allocation.status);
            const label = statusLabels[allocation.status]?.[locale] ?? allocation.status.replace(/_/g, " ");
            return (
              <div
                key={allocation.id}
                className={`py-6 pl-4 border-l-2 space-y-4 ${
                  actionable ? "border-l-terracotta" : "border-l-forest/50"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="font-mono text-xs text-forest">{requestCode}</p>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          actionable ? "text-terracotta" : "text-forest"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${actionable ? "bg-terracotta" : "bg-forest"}`}
                          aria-hidden="true"
                        />
                        {label}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-[28px] text-ink mt-1 leading-snug">{requestTitle}</h2>
                    <p className="text-xs text-subdued mt-1">
                      {buyerOrganisation} ({destinationCity}) · {workshopNameEn}
                    </p>
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-4 text-sm pt-3 border-t border-border-stone">
                  <div>
                    <dt className="text-xs text-subdued">{locale === "hi" ? "पीस संख्या" : "Assigned qty"}</dt>
                    <dd className="font-semibold text-ink tabular-nums mt-0.5">{allocation.allocatedUnits} pcs</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subdued">{locale === "hi" ? "प्रति पीस कीमत" : "Unit price"}</dt>
                    <dd className="font-semibold text-ink tabular-nums mt-0.5">{formatInrExact(allocation.unitPricePaise)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subdued">{locale === "hi" ? "अंतिम तिथि" : "Due date"}</dt>
                    <dd className="font-medium text-ink mt-0.5">{formatShortDate(allocation.estimatedCompletionDate, locale)}</dd>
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
