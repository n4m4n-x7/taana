import { getSessionUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/i18n/server";
import { getUserCartAndWishlistCounts } from "@/server/queries";
import { ModeBanner } from "./mode-banner";
import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  const [locale, user] = await Promise.all([getLocale(), getSessionUser()]);
  const dict = await getDictionary(locale);
  const counts = user ? await getUserCartAndWishlistCounts(user.id) : { cartCount: 0, wishlistCount: 0 };

  return (
    <>
      <ModeBanner locale={locale} />
      <SiteHeaderClient
        locale={locale}
        dict={dict}
        user={
          user
            ? {
                id: user.id,
                name: user.name,
                role: user.role,
                isDemoAccount: user.isDemoAccount,
              }
            : null
        }
        cartCount={counts.cartCount}
      />
    </>
  );
}
