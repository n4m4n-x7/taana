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
    <div className="editorial-container py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8">
        <div className="space-y-2">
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
          <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.05]">{title}</h1>
          <p className="text-sm text-subdued max-w-2xl">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {/* Minimal hairline underline tabs — wraps cleanly without floating border clash on mobile */}
      <nav
        aria-label="Workspace navigation"
        className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border-stone pb-3 mb-10"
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
    </div>
  );
}
