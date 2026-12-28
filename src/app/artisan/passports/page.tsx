import Link from "next/link";
import { redirect } from "next/navigation";
import { inArray } from "drizzle-orm";
import { Download } from "lucide-react";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getDb } from "@/db";
import { craftPassports } from "@/db/schema";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { getArtisanNav } from "@/lib/workspace-nav";
import { TrustBadge } from "@/components/ui/trust-badge";
import { Button } from "@/components/ui/button";

export default async function ArtisanPassportsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) redirect("/login?next=/artisan/passports");
  if (!hasRole(user, ["ARTISAN", "COOPERATIVE", "ADMIN"])) redirect("/demo");

  const db = await getDb();
  const wsIds = user.role === "ADMIN" || user.role === "COOPERATIVE" ? null : user.workshopIds;
  const rows = await db
    .select()
    .from(craftPassports)
    .where(wsIds && wsIds.length > 0 ? inArray(craftPassports.workshopId, wsIds) : undefined);

  const dict = await getDictionary(locale);

  return (
    <WorkspaceShell
      title={dict.artisan.passports}
      subtitle={
        locale === "hi"
          ? "टैग पर लगाने के लिए असली क्यूआर कोड डाउनलोड करें या प्रिंट करें।"
          : "Download or print real QR hangtag labels pointing to each product's Craft Passport."
      }
      roleLabel={locale === "hi" ? "कारीगर कार्यक्षेत्र" : "Artisan Workspace"}
      user={user}
      navItems={getArtisanNav(dict)}
      currentPath="/artisan/passports"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rows.map((p) => (
          <div key={p.id} className="rounded-[10px] border border-border-stone bg-white p-5 space-y-4 text-center">
            <div className="flex justify-center">
              <TrustBadge status={p.trustStatus} compact locale={locale} />
            </div>
            <img
              src={`/api/passports/${encodeURIComponent(p.publicId)}/qr`}
              alt={`QR label for ${p.publicId}`}
              className="mx-auto h-36 w-36 rounded-[6px] border border-border-stone p-2 bg-white"
            />
            <div>
              <Link href={`/passport/${p.publicId}`} className="font-mono text-xs font-semibold text-forest hover:underline">
                {p.publicId}
              </Link>
              <p className="text-xs text-subdued mt-0.5">{p.craftNameSnapshot}</p>
            </div>
            <div className="flex justify-center gap-2 no-print">
              <Button asChild size="sm" variant="subtle">
                <a href={`/api/passports/${encodeURIComponent(p.publicId)}/qr?format=png&download=true`}>
                  <Download className="h-3.5 w-3.5" /> PNG
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href={`/api/passports/${encodeURIComponent(p.publicId)}/qr?format=svg&download=true`}>
                  <Download className="h-3.5 w-3.5" /> SVG
                </a>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </WorkspaceShell>
  );
}
