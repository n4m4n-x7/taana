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
    <header className="no-print sticky top-0 z-40 border-b border-border-stone bg-ivory">
      <div className="editorial-container flex h-16 items-center justify-between gap-6">
        {/* Left: Wordmark */}
        <Link href="/" className="shrink-0 focus-visible:outline-offset-4" aria-label="TAANA Home">
          <TaanaLogo locale={locale} />
        </Link>

        {/* Centre: Quiet text-only navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {navLinks.map((item) => {
            const rootSeg = `/${item.href.split("/")[1]}`;
            const active = pathname === item.href || (rootSeg !== "/" && pathname.startsWith(rootSeg));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[13px] tracking-[0.01em] transition-colors py-1",
                  active
                    ? "text-ink font-medium border-b border-ink"
                    : "text-subdued hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Borderless editorial utilities */}
        <div className="hidden md:flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            disabled={switchingLang}
            className="text-[13px] text-subdued hover:text-ink transition-colors cursor-pointer"
            aria-label="Switch language between English and Hindi"
            data-testid="locale-toggle"
          >
            {locale === "en" ? "हिन्दी" : "English"}
          </button>

          <span className="h-3.5 w-px bg-border-stone" aria-hidden="true" />

          {user ? (
            <div className="flex items-center gap-4">
              <Link
                href={getWorkspaceHref(user.role)}
                className="text-[13px] font-medium text-ink hover:text-forest transition-colors"
              >
                {dict.nav.workspace}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-subdued hover:text-terracotta transition-colors cursor-pointer"
                aria-label={dict.nav.signOut}
                title={dict.nav.signOut}
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-[13px] text-charcoal hover:text-ink transition-colors"
            >
              {dict.nav.signIn}
            </Link>
          )}

          <Link
            href={user ? "/buyer/saved?tab=bag" : "/login?next=/buyer/saved?tab=bag"}
            className="inline-flex items-center gap-1.5 text-[13px] text-ink hover:text-forest transition-colors"
            aria-label={dict.nav.bag}
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
            <span className="tabular-nums">{cartCount}</span>
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-4">
          <button
            type="button"
            onClick={toggleLocale}
            disabled={switchingLang}
            className="md:hidden text-xs font-medium text-charcoal cursor-pointer"
            data-testid="locale-toggle-mobile"
          >
            {locale === "en" ? "हि" : "EN"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-1 text-ink cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border-stone bg-ivory px-5 py-6 space-y-5">
          <nav className="flex flex-col divide-y divide-border-stone/70" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-base text-ink py-3 hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/demo"
              onClick={() => setMobileOpen(false)}
              className="text-base text-terracotta py-3"
            >
              {dict.nav.demo}
            </Link>
          </nav>
          <div className="flex flex-wrap gap-3 pt-1">
            {user ? (
              <>
                <Button asChild size="default" className="flex-1">
                  <Link href={getWorkspaceHref(user.role)} onClick={() => setMobileOpen(false)}>
                    {dict.nav.workspace}
                  </Link>
                </Button>
                <Button variant="outline" onClick={handleLogout}>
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
