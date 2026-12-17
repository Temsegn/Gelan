/**
 * Roles, demo users and access rules. Mirrors the RBAC model the NestJS backend will enforce
 * (the server is the source of truth; the UI only hides what a role cannot use).
 */

export type Role =
  | "system-admin"
  | "web-admin"
  | "content-editor"
  | "content-approver"
  | "investment-officer"
  | "tenant-officer"
  | "infrastructure-officer"
  | "support-officer"
  | "hr-officer"
  | "finance-officer"
  | "executive"
  | "investor"
  | "tenant"
  | "supplier";

export type Module =
  | "dashboard"
  | "investment"
  | "tenant-services"
  | "infrastructure"
  | "helpdesk"
  | "marketplace"
  | "cms"
  | "cms-approve"
  | "hr"
  | "finance"
  | "reports"
  | "users"
  | "audit";

export const roleLabels: Record<Role, string> = {
  "system-admin": "System Administrator",
  "web-admin": "Website Administrator",
  "content-editor": "Content Editor",
  "content-approver": "Content Approver",
  "investment-officer": "Investment Department Officer",
  "tenant-officer": "Tenant Services Officer",
  "infrastructure-officer": "Infrastructure & Utility Officer",
  "support-officer": "Customer Support Officer",
  "hr-officer": "Human Resources Officer",
  "finance-officer": "Finance Officer",
  executive: "Management / Executive",
  investor: "Registered Investor",
  tenant: "Registered Tenant",
  supplier: "Manufacturer / Supplier",
};

export const staffRoles: Role[] = [
  "system-admin",
  "web-admin",
  "content-editor",
  "content-approver",
  "investment-officer",
  "tenant-officer",
  "infrastructure-officer",
  "support-officer",
  "hr-officer",
  "finance-officer",
  "executive",
];

export const isStaff = (r: Role) => staffRoles.includes(r);

const all: Module[] = ["dashboard", "investment", "tenant-services", "infrastructure", "helpdesk", "marketplace", "cms", "cms-approve", "hr", "finance", "reports", "users", "audit"];

export const roleModules: Record<Role, Module[]> = {
  "system-admin": all,
  "web-admin": ["dashboard", "cms", "cms-approve", "marketplace", "reports", "users", "audit"],
  "content-editor": ["dashboard", "cms"],
  "content-approver": ["dashboard", "cms", "cms-approve"],
  "investment-officer": ["dashboard", "investment", "reports"],
  "tenant-officer": ["dashboard", "tenant-services", "marketplace", "reports"],
  "infrastructure-officer": ["dashboard", "infrastructure", "tenant-services", "reports"],
  "support-officer": ["dashboard", "helpdesk", "reports"],
  "hr-officer": ["dashboard", "hr"],
  "finance-officer": ["dashboard", "finance", "reports"],
  executive: ["dashboard", "investment", "tenant-services", "infrastructure", "helpdesk", "marketplace", "reports"],
  investor: [],
  tenant: [],
  supplier: [],
};

export const can = (role: Role, m: Module) => roleModules[role]?.includes(m) ?? false;

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  org?: string;
  title?: string;
  department?: string;
  phone?: string;
  tenantId?: string;
  active: boolean;
  mfa: boolean;
  lastLogin: string;
}

export const demoUsers: DemoUser[] = [
  { id: "u-admin", name: "Selam Tesfaye", email: "selam.t@gelangura.example", role: "system-admin", title: "ICT Lead", department: "ICT", phone: "+251 11 000 0110", active: true, mfa: true, lastLogin: "2026-12-17T07:42:00Z" },
  { id: "u-webadmin", name: "Dawit Alemu", email: "dawit.a@gelangura.example", role: "web-admin", title: "Web Administrator", department: "Communications", phone: "+251 11 000 0111", active: true, mfa: true, lastLogin: "2026-12-16T15:10:00Z" },
  { id: "u-editor", name: "Hana Girma", email: "hana.g@gelangura.example", role: "content-editor", title: "Communications Officer", department: "Communications", phone: "+251 11 000 0112", active: true, mfa: false, lastLogin: "2026-12-17T06:55:00Z" },
  { id: "u-approver", name: "Yonas Bekele", email: "yonas.b@gelangura.example", role: "content-approver", title: "Head of Communications", department: "Communications", phone: "+251 11 000 0113", active: true, mfa: true, lastLogin: "2026-12-15T09:20:00Z" },
  { id: "u-invest", name: "Meron Haile", email: "meron.h@gelangura.example", role: "investment-officer", title: "Senior Investment Officer", department: "Investment", phone: "+251 11 000 0114", active: true, mfa: true, lastLogin: "2026-12-17T08:01:00Z" },
  { id: "u-tenantoff", name: "Abebe Kebede", email: "abebe.k@gelangura.example", role: "tenant-officer", title: "Tenant Services Officer", department: "Tenant Services", phone: "+251 11 000 0115", active: true, mfa: true, lastLogin: "2026-12-17T07:30:00Z" },
  { id: "u-infra", name: "Tigist Mulugeta", email: "tigist.m@gelangura.example", role: "infrastructure-officer", title: "Utilities Engineer", department: "Infrastructure", phone: "+251 11 000 0116", active: true, mfa: true, lastLogin: "2026-12-16T12:45:00Z" },
  { id: "u-support", name: "Samuel Getachew", email: "samuel.g@gelangura.example", role: "support-officer", title: "Customer Support Officer", department: "Customer Service", phone: "+251 11 000 0117", active: true, mfa: false, lastLogin: "2026-12-17T08:15:00Z" },
  { id: "u-hr", name: "Rahel Assefa", email: "rahel.a@gelangura.example", role: "hr-officer", title: "HR Officer", department: "Human Resources", phone: "+251 11 000 0118", active: true, mfa: true, lastLogin: "2026-12-16T10:05:00Z" },
  { id: "u-finance", name: "Kaleb Worku", email: "kaleb.w@gelangura.example", role: "finance-officer", title: "Finance Officer", department: "Finance", phone: "+251 11 000 0119", active: true, mfa: true, lastLogin: "2026-12-14T14:00:00Z" },
  { id: "u-exec", name: "Mekdes Tadesse", email: "mekdes.t@gelangura.example", role: "executive", title: "Park General Manager", department: "Management", phone: "+251 11 000 0100", active: true, mfa: true, lastLogin: "2026-12-17T06:30:00Z" },
  { id: "u-investor", name: "Liang Wei", email: "liang.wei@horizon-agro.example", role: "investor", org: "Horizon Agro Investments Ltd", title: "Director", phone: "+86 10 0000 0000", active: true, mfa: false, lastLogin: "2026-12-16T18:20:00Z" },
  { id: "u-tenant", name: "Bethlehem Tadesse", email: "bethlehem@abayfoods.example", role: "tenant", org: "Abay Foods PLC", title: "Operations Manager", tenantId: "t-1", phone: "+251 91 000 0001", active: true, mfa: false, lastLogin: "2026-12-17T05:50:00Z" },
  { id: "u-supplier", name: "Henok Desta", email: "henok@bluenileleather.example", role: "supplier", org: "Blue Nile Leather Works", title: "Sales Manager", tenantId: "t-6", phone: "+251 91 000 0006", active: true, mfa: false, lastLogin: "2026-12-16T11:40:00Z" },
];

export const getUser = (id: string) => demoUsers.find((u) => u.id === id);
export const userForRole = (role: Role) => demoUsers.find((u) => u.role === role)!;

/** Where each role lands after sign-in. */
export function homeFor(role: Role): string {
  if (role === "investor") return "/portal/investor";
  if (role === "tenant") return "/portal/tenant";
  if (role === "supplier") return "/portal/supplier";
  return "/admin";
}

export const SESSION_COOKIE = "gg-demo-session";

/** Where to go after sign-in: the requested page if this role may open it, otherwise the role's home. */
export function landingFor(role: Role, next?: string | null): string {
  const ok =
    !!next &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    (next.startsWith("/admin") || next.startsWith("/portal/employee")
      ? isStaff(role)
      : next.startsWith("/portal/investor")
        ? role === "investor"
        : next.startsWith("/portal/tenant") || next.startsWith("/portal/supplier")
          ? role === "tenant" || role === "supplier"
          : true);
  return ok ? next! : homeFor(role);
}
