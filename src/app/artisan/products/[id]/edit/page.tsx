import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { canManageWorkshop, getSessionUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { productImages, products } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { ArtisanProductFormClient } from "@/features/artisan/product-form-client";

export default async function ArtisanEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login");
  const { id } = await params;

  const db = await getDb();
  const [prod] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!prod) notFound();
  if (!canManageWorkshop(user, prod.workshopId)) redirect("/artisan/products");

  const [img] = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, prod.id))
    .limit(1);

  const dict = await getDictionary(locale);

  return (
    <WorkspaceShell
      title={locale === "hi" ? "उत्पाद संपादित करें" : "Edit product"}
      subtitle={prod.nameEn}
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/products"
    >
      <ArtisanProductFormClient
        mode="edit"
        productId={prod.id}
        workshopId={prod.workshopId}
        locale={locale}
        initial={{
          nameEn: prod.nameEn,
          nameHi: prod.nameHi,
          category: prod.category,
          materials: prod.materials,
          primaryMaterial: prod.primaryMaterial,
          dimensions: prod.dimensions,
          retailPriceInr: Math.round(prod.retailPricePaise / 100),
          wholesalePriceInr: Math.round(prod.wholesalePricePaise / 100),
          moq: prod.moq,
          leadTimeDays: prod.leadTimeDays,
          stockQty: prod.stockQty,
          storyEn: prod.storyEn,
          storyHi: prod.storyHi,
          imageUrl: img?.url ?? "/images/noor-kurta.jpg",
        }}
      />
    </WorkspaceShell>
  );
}
