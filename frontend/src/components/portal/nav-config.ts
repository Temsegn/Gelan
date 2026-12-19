import {
  BarChart3,
  Briefcase,
  Building2,
  FileText,
  Headset,
  Home,
  Landmark,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  User,
  UserRound,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { can, type Module, type Role } from "@/lib/auth/roles";

export type PortalId = "investor" | "tenant" | "supplier" | "employee" | "admin";

export interface SideLink {
  label: string;
  href: string;
  /** Badge key resolved from live data in the shell. */
  badge?: string;
  exact?: boolean;
  /** Module that must be readable for the link to show (back office). */
  module?: Module;
}
export interface SideGroup {
  title?: string;
  icon?: LucideIcon;
  /** Section separator label shown above this group. */
  section?: string;
  links: SideLink[];
}

export const portalNames: Record<PortalId, string> = {
  investor: "Investor Portal",
  tenant: "Company Portal",
  supplier: "B2B Marketplace",
  employee: "Employee Portal",
  admin: "Management & Back Office",
};

export const portalNav: Record<Exclude<PortalId, "admin">, SideGroup[]> = {
  investor: [
    { icon: Home, links: [{ label: "Overview", href: "/portal/investor", exact: true }] },
    {
      title: "Investment",
      icon: Briefcase,
      links: [
        { label: "Inquiries", href: "/portal/investor/inquiries" },
        { label: "Applications", href: "/portal/investor/applications", badge: "investor-action" },
        { label: "New application", href: "/portal/investor/applications/new" },
        { label: "Application history", href: "/portal/investor/history" },
      ],
    },
    {
      title: "Services",
      icon: MessageSquare,
      links: [
        { label: "Service requests", href: "/portal/investor/requests" },
        { label: "Messages", href: "/portal/investor/messages" },
        { label: "Notifications", href: "/portal/investor/notifications", badge: "unread" },
      ],
    },
    { title: "Account", icon: User, links: [{ label: "Profile", href: "/portal/investor/profile" }] },
  ],
  tenant: [
    { icon: Home, links: [{ label: "Overview", href: "/portal/tenant", exact: true }] },
    {
      title: "My facility",
      icon: Building2,
      links: [
        { label: "Facility information", href: "/portal/tenant/facility" },
        { label: "Company profile", href: "/portal/tenant/profile" },
        { label: "Documents", href: "/portal/tenant/documents" },
      ],
    },
    {
      title: "Requests",
      icon: Wrench,
      links: [
        { label: "All requests", href: "/portal/tenant/requests", badge: "tenant-open" },
        { label: "New request", href: "/portal/tenant/requests/new" },
      ],
    },
    {
      title: "Communication",
      icon: Megaphone,
      links: [
        { label: "Announcements", href: "/portal/tenant/announcements" },
        { label: "Messages", href: "/portal/tenant/messages" },
        { label: "Notifications", href: "/portal/tenant/notifications", badge: "unread" },
      ],
    },
    { title: "Finance", icon: Receipt, links: [{ label: "Billing & payments", href: "/portal/tenant/billing" }] },
  ],
  supplier: [
    { icon: Home, links: [{ label: "Overview", href: "/portal/supplier", exact: true }] },
    {
      title: "Catalogue",
      icon: Package,
      links: [
        { label: "My products", href: "/portal/supplier/products" },
        { label: "Add product", href: "/portal/supplier/products/new" },
      ],
    },
    {
      title: "Business",
      icon: ShoppingBag,
      links: [
        { label: "Inquiries", href: "/portal/supplier/inquiries", badge: "supplier-new" },
        { label: "Connection requests", href: "/portal/supplier/connections" },
        { label: "Browse marketplace", href: "/marketplace" },
      ],
    },
    {
      title: "Account",
      icon: User,
      links: [
        { label: "Company profile", href: "/portal/supplier/profile" },
        { label: "Notifications", href: "/portal/supplier/notifications", badge: "unread" },
      ],
    },
  ],
  employee: [
    { title: "Home", links: [{ label: "Overview", href: "/portal/employee", exact: true }] },
    {
      title: "Information",
      links: [
        { label: "Announcements", href: "/portal/employee/announcements" },
        { label: "Administrative notices", href: "/portal/employee/notices" },
        { label: "Staff directory", href: "/portal/employee/directory" },
        { label: "Documents", href: "/portal/employee/documents" },
      ],
    },
    {
      title: "HR",
      links: [
        { label: "HR information", href: "/portal/employee/hr" },
        { label: "Leave requests", href: "/portal/employee/leave" },
      ],
    },
    { title: "Communication", links: [{ label: "Staff messages", href: "/portal/employee/messages" }] },
  ],
};

const BO = "Management & back office";

const adminGroups: SideGroup[] = [
  { title: "Management", icon: LayoutDashboard, section: BO, links: [{ label: "Management dashboard", href: "/admin", exact: true, module: "dashboard" }] },
  {
    title: "Investment",
    icon: Briefcase,
    links: [
      { label: "Applications", href: "/admin/investment?kind=investment-application", badge: "inv-app", module: "investment" },
      { label: "Inquiries", href: "/admin/investment?kind=investment-inquiry", badge: "inv-inq", module: "investment" },
      { label: "Factory sheds", href: "/admin/sheds", module: "investment" },
    ],
  },
  {
    title: "Resident company services",
    icon: Building2,
    links: [
      { label: "Service requests", href: "/admin/tenant-services", badge: "tenant-q", module: "tenant-services" },
      { label: "Profile approvals", href: "/admin/tenant-services?kind=profile-update", badge: "profile-q", module: "tenant-services" },
      { label: "Resident companies", href: "/admin/tenants", module: "tenant-services" },
    ],
  },
  { title: "Infrastructure", icon: Zap, links: [{ label: "Utility status", href: "/admin/infrastructure", badge: "infra-alerts", module: "infrastructure" }] },
  {
    title: "Helpdesk",
    icon: Headset,
    links: [
      { label: "Tickets", href: "/admin/helpdesk", badge: "tickets", module: "helpdesk" },
      { label: "Performance reports", href: "/admin/helpdesk/reports", module: "helpdesk" },
    ],
  },
  {
    title: "Marketplace",
    icon: ShoppingBag,
    links: [
      { label: "Product approvals", href: "/admin/marketplace", badge: "products-q", module: "marketplace" },
      { label: "Inquiries & connections", href: "/admin/marketplace/inquiries", module: "marketplace" },
    ],
  },
  {
    title: "Content (CMS)",
    icon: FileText,
    links: [
      { label: "Content management", href: "/admin/cms", badge: "cms-review", module: "cms" },
      { label: "New content", href: "/admin/cms/new", module: "cms" },
      { label: "Media library", href: "/admin/cms/media", module: "cms" },
      { label: "Menus", href: "/admin/cms/menus", module: "cms" },
    ],
  },
  {
    title: "Human resources",
    icon: Users,
    links: [
      { label: "Leave approvals", href: "/admin/hr", badge: "leave-q", module: "hr" },
      { label: "Employees", href: "/admin/hr/employees", module: "hr" },
    ],
  },
  { title: "Finance", icon: Landmark, links: [{ label: "Billing overview", href: "/admin/finance", module: "finance" }] },
  { title: "Reports", icon: BarChart3, links: [{ label: "Reports & exports", href: "/admin/reports", module: "reports" }] },
  {
    title: "Administration",
    icon: ShieldCheck,
    links: [
      { label: "Users", href: "/admin/users", module: "users" },
      { label: "Roles & permissions", href: "/admin/roles", module: "users" },
      { label: "Audit log", href: "/admin/audit", module: "audit" },
    ],
  },
];

/** Back-office sidebar for a role. Pass the effective modules (permission matrix) when known. */
export function adminNavFor(role: Role, modules?: Module[]): SideGroup[] {
  const has = (m?: Module) => !m || (modules ? modules.includes(m) : can(role, m));
  const groups = adminGroups.map((g) => ({ ...g, links: g.links.filter((l) => has(l.module)) })).filter((g) => g.links.length > 0);
  if (groups[0] && groups[0].section !== BO) groups[0] = { ...groups[0], section: BO };
  groups.push({ title: "Self-service", icon: UserRound, section: "Self-service", links: [{ label: "Employee portal", href: "/portal/employee" }] });
  return groups;
}
