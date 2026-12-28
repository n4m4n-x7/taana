import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/db";
import { cartItems, products, profiles, wishlists } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { BUYER_NAV } from "@/lib/workspace-nav";
import { SavedAndBagClient } from "@/features/buyer/saved-and-bag-client";

export default async function BuyerSavedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/buyer/saved");
  const sp = await searchParams;
  const defaultTab = typeof sp.tab === "string" ? sp.tab : "bag";

  const db = await getDb();
  const [bagRows, wishRows, profRow] = await Promise.all([
    db
      .select({
        id: cartItems.id,
        productId: cartItems.productId,
        variantLabel: cartItems.variantLabel,
        quantity: cartItems.quantity,
        slug: products.slug,
        nameEn: products.nameEn,
        retailPricePaise: products.retailPricePaise,
        primaryImage: sql<string | null>`(SELECT url FROM product_images pi WHERE pi.product_id = ${products.id} ORDER BY pi.is_primary DESC LIMIT 1)`,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, user.id)),
    db
      .select({
        id: wishlists.id,
        productId: wishlists.productId,
        slug: products.slug,
        nameEn: products.nameEn,
        retailPricePaise: products.retailPricePaise,
        primaryImage: sql<string | null>`(SELECT url FROM product_images pi WHERE pi.product_id = ${products.id} ORDER BY pi.is_primary DESC LIMIT 1)`,
      })
      .from(wishlists)
      .innerJoin(products, eq(wishlists.productId, products.id))
      .where(eq(wishlists.userId, user.id)),
    db.select().from(profiles).where(eq(profiles.userId, user.id)).limit(1),
  ]);

  return (
    <WorkspaceShell
      title="Saved & shopping bag"
      subtitle="Persistent bag with simulated checkout and saved craft wishlist."
      roleLabel="Buyer"
      user={user}
      navItems={BUYER_NAV}
      currentPath="/buyer/saved"
    >
      <SavedAndBagClient
        bag={bagRows}
        saved={wishRows}
        defaultTab={defaultTab}
        defaultCountry={profRow[0]?.country ?? "United Kingdom"}
        defaultCity={profRow[0]?.city ?? "London"}
      />
    </WorkspaceShell>
  );
}
