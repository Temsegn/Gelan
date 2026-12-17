import { can, type Module, type Role } from "@/lib/auth/roles";

export type PortalId = "investor" | "tenant" | "supplier" | "employee" | "admin";

export interface SideLink {
  label: string;
  href: string;
  /** Badge key resolved from live data in the shell. */
  badge?: string;
  exact?: boolean;
}
export interface SideGroup {
  title?: string;
  links: SideLink[];
}

export const portalNames: Record<PortalId, string> = {
  investor: "Investor Portal",
  tenant: "Tenant Portal",
  supplier: "B2B Marketplace",
  employee: "Employee Portal",
  admin: "Management & Back Office",
};

export const portalNav: Record<Exclude<PortalId, "admin">, SideGroup[]> = {
  investor: [
    { links: [{ label: "Overview", href: "/portal/investor", exact: true }] },
    {
      title: "Investment",
      links: [
        { label: "Inquiries", href: "/portal/investor/inquiries" },
        { label: "Applications", href: "/portal/investor/applications", badge: "investor-action" },
        { label: "New application", href: "/portal/investor/applications/new" },
        { label: "Application history", href: "/portal/investor/history" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "Service requests", href: "/portal/investor/requests" },
        { label: "Messages", href: "/portal/investor/messages" },
        { label: "Notifications", href: "/portal/investor/notifications", badge: "unread" },
      ],
    },
    { title: "Account", links: [{ label: "Profile", href: "/portal/investor/profile" }] },
  ],
  tenant: [
    { links: [{ label: "Overview", href: "/portal/tenant", exact: true }] },
    {
      title: "My facility",
      links: [
        { label: "Facility information", href: "/portal/tenant/facility" },
        { label: "Company profile", href: "/portal/tenant/profile" },
        { label: "Documents", href: "/portal/tenant/documents" },
      ],
    },
    {
      title: "Requests",
      links: [
        { label: "All requests", href: "/portal/tenant/requests", badge: "tenant-open" },
        { label: "New request", href: "/portal/tenant/requests/new" },
      ],
    },
    {
      title: "Communication",
      links: [
        { label: "Announcements", href: "/portal/tenant/announcements" },
        { label: "Messages", href: "/portal/tenant/messages" },
        { label: "Notifications", href: "/portal/tenant/notifications", badge: "unread" },
      ],
    },
    { title: "Finance", links: [{ label: "Billing & payments", href: "/portal/tenant/billing" }] },
  ],
  supplier: [
    { links: [{ label: "Overview", href: "/portal/supplier", exact: true }] },
    {
      title: "Catalogue",
      links: [
        { label: "My products", href: "/portal/supplier/products" },
        { label: "Add product", href: "/portal/supplier/products/new" },
      ],
    },
    {
      title: "Business",
      links: [
        { label: "Inquiries", href: "/portal/supplier/inquiries", badge: "supplier-new" },
        { label: "Connection requests", href: "/portal/supplier/connections" },
        { label: "Browse marketplace", href: "/marketplace" },
      ],
    },
    {
      title: "Account",
      links: [
        { label: "Company profile", href: "/portal/supplier/profile" },
        { label: "Notifications", href: "/portal/supplier/notifications", badge: "unread" },
      ],
    },
  ],
  employee: [
    { links: [{ label: "Overview", href: "/portal/employee", exact: true }] },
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
    { title: "Back office", links: [{ label: "Go to back office", href: "/admin" }] },
  ],
};

const adminGroups: { title?: string; module: Module; links: SideLink[] }[] = [
  { module: "dashboard", links: [{ label: "Management dashboard", href: "/admin", exact: true }, { label: "All features", href: "/admin/features" }] },
  {
    title: "Investment",
    module: "investment",
    links: [
      { label: "Applications", href: "/admin/investment?kind=investment-application", badge: "inv-app" },
      { label: "Inquiries", href: "/admin/investment?kind=investment-inquiry", badge: "inv-inq" },
      { label: "Factory sheds", href: "/admin/sheds" },
    ],
  },
  {
    title: "Tenant services",
    module: "tenant-services",
    links: [
      { label: "Service requests", href: "/admin/tenant-services", badge: "tenant-q" },
      { label: "Profile approvals", href: "/admin/tenant-services?kind=profile-update", badge: "profile-q" },
      { label: "Tenants", href: "/admin/tenants" },
    ],
  },
  { title: "Infrastructure", module: "infrastructure", links: [{ label: "Utility status", href: "/admin/infrastructure" }] },
  {
    title: "Helpdesk",
    module: "helpdesk",
    links: [
      { label: "Tickets", href: "/admin/helpdesk", badge: "tickets" },
      { label: "Performance report", href: "/admin/helpdesk/reports" },
    ],
  },
  {
    title: "Marketplace",
    module: "marketplace",
    links: [
      { label: "Product approvals", href: "/admin/marketplace", badge: "products-q" },
      { label: "Inquiries & connections", href: "/admin/marketplace/inquiries" },
    ],
  },
  {
    title: "Content (CMS)",
    module: "cms",
    links: [
      { label: "Content", href: "/admin/cms", badge: "cms-review" },
      { label: "New content", href: "/admin/cms/new" },
      { label: "Media library", href: "/admin/cms/media" },
      { label: "Menus", href: "/admin/cms/menus" },
    ],
  },
  { title: "Human resources", module: "hr", links: [{ label: "Leave approvals", href: "/admin/hr", badge: "leave-q" }] },
  { title: "Finance", module: "finance", links: [{ label: "Billing overview", href: "/admin/finance" }] },
  { title: "Reports", module: "reports", links: [{ label: "Reports & exports", href: "/admin/reports" }] },
  {
    title: "Administration",
    module: "users",
    links: [
      { label: "Users", href: "/admin/users" },
      { label: "Roles & permissions", href: "/admin/roles" },
    ],
  },
  { module: "audit", links: [{ label: "Audit log", href: "/admin/audit" }] },
];

/** Back-office sidebar for a role. Pass the effective modules (permission matrix) when known. */
export function adminNavFor(role: Role, modules?: Module[]): SideGroup[] {
  const has = (m: Module) => (modules ? modules.includes(m) : can(role, m));
  const groups: SideGroup[] = adminGroups.filter((g) => has(g.module)).map(({ title, links }) => ({ title, links }));
  if (role === "system-admin") {
    groups.push({
      title: "Portals",
      links: [
        { label: "Investor portal", href: "/portal/investor" },
        { label: "Tenant portal", href: "/portal/tenant" },
        { label: "B2B supplier portal", href: "/portal/supplier" },
        { label: "Employee portal", href: "/portal/employee" },
      ],
    });
  } else groups.push({ title: "Self-service", links: [{ label: "Employee portal", href: "/portal/employee" }] });
  return groups;
}
