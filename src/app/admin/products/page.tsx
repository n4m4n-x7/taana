import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDb } from "@/db";
import { districts, products } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ADMIN_NAV } from "@/lib/workspace-nav";
import { TrustBadge } from "@/components/ui/trust-badge";
import { formatInrExact } from "@/lib/money";

export default async function AdminProductsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/products");
  if (!hasRole(user, ["REVIEWER", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const rows = await db
    .select({
      product: products,
      districtName: districts.nameEn,
    })
    .from(products)
    .innerJoin(districts, eq(products.districtId, districts.id));

  return (
    <WorkspaceShell
      title="Catalogue oversight"
      subtitle="All published and archived craft listings across eight demonstration districts."
      roleLabel={user.role === "ADMIN" ? "Administrator" : "Reviewer"}
      user={user}
      navItems={ADMIN_NAV}
      currentPath="/admin/products"
    >
      <div className="rounded-[8px] border border-border-stone bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-linen/60 text-left text-xs text-subdued border-b border-border-stone">
            <tr>
              <th className="py-3 px-5 font-medium">Piece</th>
              <th className="py-3 px-4 font-medium">District</th>
              <th className="py-3 px-4 font-medium text-right">Retail</th>
              <th className="py-3 px-4 font-medium text-right">Stock</th>
              <th className="py-3 px-5 font-medium">Trust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-stone/70">
            {rows.map(({ product, districtName }) => (
              <tr key={product.id}>
                <td className="py-3 px-5">
                  <Link href={`/products/${product.slug}`} className="font-medium text-ink hover:text-forest">
                    {product.nameEn}
                  </Link>
                  <span className="block font-mono text-[11px] text-subdued">{product.sku}</span>
                </td>
                <td className="py-3 px-4 text-xs">{districtName}</td>
                <td className="py-3 px-4 text-right tabular-nums">{formatInrExact(product.retailPricePaise)}</td>
                <td className="py-3 px-4 text-right tabular-nums">{product.stockQty}</td>
                <td className="py-3 px-5"><TrustBadge status={product.evidenceStatus} compact /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WorkspaceShell>
  );
}
