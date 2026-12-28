import Link from "next/link";
import { redirect } from "next/navigation";
import { inArray, sql } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { Button } from "@/components/ui/button";
import { TrustBadge } from "@/components/ui/trust-badge";
import { formatInrExact } from "@/lib/money";

export default async function ArtisanProductsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/products");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const dict = await getDictionary(locale);
  const db = await getDb();
  const wsIds = user.role === "ADMIN" || user.role === "COOPERATIVE" ? null : user.workshopIds;

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      nameEn: products.nameEn,
      nameHi: products.nameHi,
      retailPricePaise: products.retailPricePaise,
      wholesalePricePaise: products.wholesalePricePaise,
      stockQty: products.stockQty,
      evidenceStatus: products.evidenceStatus,
      primaryPassportPublicId: products.primaryPassportPublicId,
      primaryImage: sql<string | null>`(SELECT url FROM product_images pi WHERE pi.product_id = ${products.id} ORDER BY pi.is_primary DESC LIMIT 1)`,
    })
    .from(products)
    .where(wsIds && wsIds.length > 0 ? inArray(products.workshopId, wsIds) : undefined);

  return (
    <WorkspaceShell
      title={dict.artisan.myProducts}
      subtitle={dict.artisan.hindiHelper}
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/products"
      action={
        <Button asChild size="touch">
          <Link href="/artisan/products/new">
            <Plus className="h-4 w-4" /> {dict.artisan.addProduct}
          </Link>
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rows.map((p) => (
          <div key={p.id} className="rounded-[10px] border border-border-stone bg-white overflow-hidden flex flex-col">
            <img
              src={p.primaryImage || "/images/noor-kurta.jpg"}
              alt={locale === "hi" ? p.nameHi : p.nameEn}
              className="aspect-[4/3] w-full object-cover bg-linen"
            />
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <TrustBadge status={p.evidenceStatus} compact locale={locale} />
                <h2 className="font-serif text-2xl text-ink leading-tight">
                  {locale === "hi" ? p.nameHi : p.nameEn}
                </h2>
                <p className="text-xs text-subdued tabular-nums">
                  Retail {formatInrExact(p.retailPricePaise)} · Stock {p.stockQty}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="subtle">
                  <Link href={`/artisan/products/${p.id}/edit`}>Edit</Link>
                </Button>
                {p.primaryPassportPublicId && (
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/passport/${p.primaryPassportPublicId}`}>QR Passport</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </WorkspaceShell>
  );
}
