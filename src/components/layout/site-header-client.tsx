"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, X, LogOut } from "lucide-react";
import { TaanaLogo } from "@/components/brand/taana-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Dictionary, Locale } from "@/i18n/dictionaries";
import type { UserRole } from "@/lib/order-lifecycle";

interface HeaderUser {
  id: string;
  name: string;
  role: UserRole;
  isDemoAccount: boolean;
}

function getWorkspaceHref(role: UserRole): string {
  switch (role) {
    case "ARTISAN":
      return "/artisan";
    case "COOPERATIVE":
      return "/cooperative";
    case "REVIEWER":
    case "ADMIN":
      return "/admin";
    default:
      return "/buyer";
  }
}

export function SiteHeaderClient({
  locale,
  dict,
  user,
  cartCount,
}: {
  locale: Locale;
  dict: Dictionary;
  user: HeaderUser | null;
  cartCount: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [switchingLang, setSwitchingLang] = React.useState(false);

  const navLinks = [
    { href: "/marketplace", label: dict.nav.explore },
    { href: "/districts", label: dict.nav.districts },
    { href: "/artisans/rukhsana-bano", label: dict.nav.artisans },
    { href: "/wholesale", label: dict.nav.wholesale },
    { href: "/verify", label: dict.nav.verify },
  ];

  async function toggleLocale() {
    setSwitchingLang(true);
    const nextLocale: Locale = locale === "en" ? "hi" : "en";
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      router.refresh();
    } finally {
      setSwitchingLang(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border-stone bg-ivory/95 backdrop-blur-sm">
      <div className="editorial-container flex h-[68px] items-center justify-between gap-4">
        {/* Left: Brand Wordmark */}
        <Link href="/" className="shrink-0 focus-visible:outline-offset-4" aria-label="TAANA Home">
          <TaanaLogo locale={locale} />
        </Link>

        {/* Centre: Editorial Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {navLinks.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm transition-colors hover:text-forest",
                  active ? "text-forest font-medium underline underline-offset-[6px] decoration-brass" : "text-charcoal"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Locale / Auth / Bag */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            disabled={switchingLang}
            className="text-xs font-medium text-charcoal hover:text-forest border border-border-stone bg-white px-2.5 py-1.5 rounded-[6px] transition-colors cursor-pointer"
            aria-label="Switch language between English and Hindi"
            data-testid="locale-toggle"
          >
            {locale === "en" ? "हिन्दी" : "English"}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Button variant="subtle" size="sm" asChild>
                <Link href={getWorkspaceHref(user.role)}>
                  {dict.nav.workspace}
                </Link>
              </Button>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 text-subdued hover:text-terracotta rounded-[6px] transition-colors cursor-pointer"
                aria-label={dict.nav.signOut}
                title={dict.nav.signOut}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-sm text-charcoal hover:text-forest px-2 py-1.5 transition-colors"
            >
              {dict.nav.signIn}
            </Link>
          )}

          <Link
            href={user ? "/buyer/saved?tab=bag" : "/login?next=/buyer/saved?tab=bag"}
            className="relative inline-flex items-center gap-1.5 text-sm text-ink border border-border-stone bg-white hover:border-forest px-3 py-1.5 rounded-[6px] transition-colors"
            aria-label={dict.nav.bag}
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
            <span className="tabular-nums text-xs font-medium">{cartCount}</span>
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            disabled={switchingLang}
            className="md:hidden text-xs font-medium border border-border-stone bg-white px-2.5 py-1.5 rounded-[6px] cursor-pointer"
            data-testid="locale-toggle-mobile"
          >
            {locale === "en" ? "हि" : "EN"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 text-ink border border-border-stone bg-white rounded-[6px] cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border-stone bg-ivory px-4 py-5 space-y-3">
          <nav className="flex flex-col space-y-2.5" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-base text-ink py-1.5 border-b border-border-stone/60 hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/demo"
              onClick={() => setMobileOpen(false)}
              className="text-base text-terracotta py-1.5 border-b border-border-stone/60"
            >
              {dict.nav.demo}
            </Link>
          </nav>
          <div className="pt-2 flex flex-wrap gap-2">
            {user ? (
              <>
                <Button asChild size="default" className="flex-1">
                  <Link href={getWorkspaceHref(user.role)} onClick={() => setMobileOpen(false)}>
                    {dict.nav.workspace}
                  </Link>
                </Button>
                <Button variant="subtle" onClick={handleLogout}>
                  {dict.nav.signOut}
                </Button>
              </>
            ) : (
              <Button asChild size="default" className="w-full">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  {dict.nav.signIn}
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
