import Link from "next/link";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";

export interface WorkspaceNavItem {
  href: string;
  label: string;
  active?: boolean;
}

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
  return (
    <div className="editorial-container py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-stone">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-subdued">
            <span className="font-medium text-forest">{roleLabel}</span>
            <span>·</span>
            <span>{user.name}</span>
            {user.isDemoAccount && (
              <>
                <span>·</span>
                <span className="rounded-[4px] bg-linen border border-border-stone px-2 py-0.5 text-[11px] text-charcoal">
                  Demo identity
                </span>
              </>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">{title}</h1>
          <p className="text-sm text-subdued max-w-2xl">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {/* Responsive sub-navigation */}
      <nav
        aria-label="Workspace navigation"
        className="flex items-center gap-1 overflow-x-auto py-3 mb-8 border-b border-border-stone/70 -mx-1 px-1"
      >
        {navItems.map((item) => {
          const isActive = item.active ?? currentPath === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "shrink-0 rounded-[6px] px-3.5 py-2 text-sm transition-colors",
                isActive
                  ? "bg-forest text-ivory font-medium"
                  : "text-charcoal hover:bg-linen hover:text-ink"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div>{children}</div>
    </div>
  );
}
