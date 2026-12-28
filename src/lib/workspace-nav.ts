import type { WorkspaceNavItem } from "@/components/layout/workspace-shell";
import type { Dictionary } from "@/i18n/dictionaries";

export const BUYER_NAV: WorkspaceNavItem[] = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/orders", label: "Orders" },
  { href: "/buyer/quotes", label: "Wholesale Quotes" },
  { href: "/buyer/saved", label: "Saved & Bag" },
  { href: "/buyer/profile", label: "Profile" },
];

export function getArtisanNav(dict: Dictionary): WorkspaceNavItem[] {
  return [
    { href: "/artisan", label: dict.artisan.home },
    { href: "/artisan/products", label: dict.artisan.myProducts },
    { href: "/artisan/requests", label: dict.artisan.newRequests },
    { href: "/artisan/orders", label: dict.artisan.myOrders },
    { href: "/artisan/capacity", label: dict.artisan.capacity },
    { href: "/artisan/passports", label: dict.artisan.passports },
    { href: "/artisan/earnings", label: dict.artisan.earnings },
    { href: "/artisan/profile", label: dict.artisan.profile },
  ];
}

export const COOP_NAV: WorkspaceNavItem[] = [
  { href: "/cooperative", label: "Overview" },
  { href: "/cooperative/allocation", label: "Allocation Engine" },
  { href: "/cooperative/orders", label: "Distributed Orders" },
  { href: "/cooperative/artisans", label: "Workshops & Capacity" },
  { href: "/cooperative/verification", label: "Verification Desk" },
];

export const ADMIN_NAV: WorkspaceNavItem[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifications" },
  { href: "/admin/products", label: "Catalogue" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/reports", label: "Reports" },
];
