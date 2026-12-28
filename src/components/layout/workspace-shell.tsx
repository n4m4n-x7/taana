import Link from "next/link";
import { Home, Inbox, ClipboardList, Package, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";

export interface WorkspaceNavItem {
  href: string;
  label: string;
  active?: boolean;
}

const ARTISAN_BOTTOM_ICONS: Record<string, typeof Home> = {
  "/artisan": Home,
  "/artisan/requests": Inbox,
  "/artisan/orders": ClipboardList,
  "/artisan/products": Package,
  "/artisan/capacity": Gauge,
};

export function WorkspaceShell({
  title,
  subtitle,
  roleLabel,
  user,
  navItems,
  currentPath,
  children,
  action,
}: {
  title: string;
  subtitle: string;
  roleLabel: string;
  user: SessionUser;
  navItems: WorkspaceNavItem[];
  currentPath: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  const isArtisan = currentPath.startsWith("/artisan");
  const bottomOrder = ["/artisan", "/artisan/requests", "/artisan/orders", "/artisan/products", "/artisan/capacity"];
  const primaryMobileItems = isArtisan
    ? bottomOrder
        .map((href) => navItems.find((item) => item.href === href))
        .filter((x): x is WorkspaceNavItem => Boolean(x))
    : [];
  const secondaryMobileItems = isArtisan
    ? navItems.filter((item) => !bottomOrder.includes(item.href))
    : [];

  return (
    <div
      data-artisan-shell={isArtisan ? "true" : undefined}
      className={cn(
        "editorial-container",
        isArtisan ? "pt-6 pb-24 sm:py-10 md:pb-12" : "py-10 sm:py-12"
      )}
    >
      <div
        className={cn(
          "flex flex-col sm:flex-row sm:items-end justify-between",
          isArtisan ? "gap-4 pb-5 sm:pb-7" : "gap-6 pb-8"
        )}
      >
        <div className="space-y-1.5">
          <p className="text-xs text-subdued">
            <span className="text-forest font-medium">{roleLabel}</span>
            <span className="mx-2 text-border-stone">/</span>
            <span>{user.name}</span>
            {user.isDemoAccount && (
              <>
                <span className="mx-2 text-border-stone">/</span>
                <span>Demo</span>
              </>
            )}
          </p>
          <h1
            className={cn(
              "text-ink",
              isArtisan
                ? "font-serif text-[34px] sm:text-5xl leading-[1.12]"
                : "font-serif text-4xl sm:text-5xl leading-[1.05]"
            )}
          >
            {title}
          </h1>
          <p className="text-sm text-subdued max-w-2xl leading-relaxed">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {/* Artisan mobile secondary strip (< md): QR Passports, Earnings, Profile */}
      {isArtisan && secondaryMobileItems.length > 0 && (
        <nav
          aria-label="More artisan tools"
          className="md:hidden flex items-center gap-5 border-t border-b border-border-stone py-2.5 mb-6 text-xs overflow-x-auto"
        >
          {secondaryMobileItems.map((item) => {
            const isActive = item.active ?? currentPath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap transition-colors",
                  isActive ? "text-ink font-semibold underline underline-offset-4" : "text-subdued hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Desktop & operational hairline underline tabs */}
      <nav
        aria-label="Workspace navigation"
        className={cn(
          "flex-wrap items-center gap-x-6 gap-y-3 border-b border-border-stone pb-3 mb-10",
          isArtisan ? "hidden md:flex" : "flex"
        )}
      >
        {navItems.map((item) => {
          const isActive = item.active ?? currentPath === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap pb-1 text-[13px] sm:text-sm transition-colors border-b-[1.5px]",
                isActive
                  ? "border-ink text-ink font-medium"
                  : "border-transparent text-subdued hover:text-ink"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div>{children}</div>

      {/* Mobile-only sticky thumb navigation bar for Artisan Workspace (< md) */}
      {isArtisan && primaryMobileItems.length > 0 && (
        <nav
          aria-label="Artisan quick navigation"
          className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-ivory/95 backdrop-blur-sm border-t border-ink/15"
        >
          <div className="grid grid-cols-5">
            {primaryMobileItems.map((item) => {
              const Icon = ARTISAN_BOTTOM_ICONS[item.href] ?? Home;
              const isActive = item.active ?? currentPath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 min-h-[60px] px-1 text-[10px] leading-tight text-center transition-colors border-t-2",
                    isActive
                      ? "border-forest text-forest font-semibold bg-linen/50"
                      : "border-transparent text-subdued hover:text-ink"
                  )}
                >
                  <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={isActive ? 2 : 1.5} />
                  <span className="truncate max-w-full">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
