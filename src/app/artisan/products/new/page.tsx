import { redirect } from "next/navigation";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { ArtisanProductFormClient } from "@/features/artisan/product-form-client";

export default async function ArtisanNewProductPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/products/new");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const dict = await getDictionary(locale);

  return (
    <WorkspaceShell
      title={dict.artisan.addProduct}
      subtitle={
        locale === "hi"
          ? "हिंदी या अंग्रेज़ी में जानकारी भरें। नया उत्पाद स्व-घोषित पासपोर्ट के साथ सहेजा जाता है।"
          : "Enter details in Hindi or English. New listings issue a self-declared Craft Passport pending review."
      }
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/products"
    >
      <ArtisanProductFormClient
        mode="create"
        workshopId={user.workshopIds[0] ?? "ws-lko-nazaakat"}
        locale={locale}
      />
    </WorkspaceShell>
  );
}
