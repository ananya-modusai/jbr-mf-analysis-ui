import { ClipboardCheck, LayoutDashboard, type LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/**
 * The sidebar. Groups follow how often people need them: start of day first, reference data last.
 * Only list pages that exist. The breadcrumb reads its labels from here too.
 */
export const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }] },
  { group: "Workspace", items: [{ label: "Vendor reviews", href: "/vendor-reviews", icon: ClipboardCheck }] },
];

/** The signed-in person shown at the bottom of the sidebar. Sample data until there is a login. */
export const CURRENT_USER = { name: "Meera Iyer", role: "Risk manager" };
