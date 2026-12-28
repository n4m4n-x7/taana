import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { orderAllocations, orders } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { getAllowedNextStates, ORDER_STATUS_META, type OrderStatus } from "@/lib/order-lifecycle";
import { OrderStageClient } from "@/features/artisan/order-stage-client";

export default async function ArtisanOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login");
  const { id } = await params;

  const db = await getDb();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) notFound();

  const allocs = await db.select().from(orderAllocations).where(eq(orderAllocations.orderId, order.id));
  const myAlloc = allocs.find((a) => user.workshopIds.includes(a.workshopId)) ?? allocs[0];

  const allowedNext = getAllowedNextStates(order.status as OrderStatus, user.role).map((st) => ({
    status: st,
    label: locale === "hi" ? ORDER_STATUS_META[st].labelHi : ORDER_STATUS_META[st].labelEn,
  }));

  const dict = await getDictionary(locale);

  return (
    <WorkspaceShell
      title={`${order.orderNumber}`}
      subtitle={`${locale === "hi" ? ORDER_STATUS_META[order.status]?.labelHi : ORDER_STATUS_META[order.status]?.labelEn} · ${order.destinationCity}`}
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/orders"
    >
      <div className="space-y-6 max-w-3xl">
        {myAlloc && (
          <div className="rounded-[10px] border border-border-stone bg-white p-5 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-subdued">{locale === "hi" ? "कुल आवंटित" : "Assigned"}</p>
              <p className="font-serif text-3xl text-ink tabular-nums">{myAlloc.allocatedUnits}</p>
            </div>
            <div>
              <p className="text-xs text-subdued">{locale === "hi" ? "तैयार" : "Completed"}</p>
              <p className="font-serif text-3xl text-forest tabular-nums">{myAlloc.completedUnits}</p>
            </div>
            <div>
              <p className="text-xs text-subdued">{locale === "hi" ? "गुणवत्ता जांच" : "QA Review"}</p>
              <p className="font-serif text-3xl text-brass tabular-nums">{myAlloc.qualityReviewUnits}</p>
            </div>
          </div>
        )}
        <OrderStageClient
          orderId={order.id}
          allocationId={myAlloc?.id}
          allowedNext={allowedNext}
          locale={locale}
        />
      </div>
    </WorkspaceShell>
  );
}
