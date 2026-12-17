/**
 * Effective access rules: the static role defaults in roles.ts, overridden by what the
 * System Administrator changes in /admin/users and /admin/roles (kept in the demo store).
 * The NestJS backend will own this; the shape stays the same.
 */
import type { DemoDB } from "@/mocks/data/portal";
import { helpdeskKinds, investmentKinds, marketplaceKinds, tenantServiceKinds, type CaseRecord } from "@/lib/cases";
import { allPerms, defaultPerms, modulesOf, roleScope, scopeKinds, type Action, type Perm } from "./permissions";
import { demoUsers, isStaff, roleLabels, type DemoUser, type Module, type Role } from "./roles";

export const isRole = (r: string): r is Role => r in roleLabels;

/** Permissions a role holds, after any matrix changes. System Administrator always holds everything. */
export function permsFor(db: DemoDB | null, role: Role): Perm[] {
  if (role === "system-admin") return allPerms;
  return ((db?.rolePerms[role] as Perm[] | undefined) ?? defaultPerms[role]) || [];
}

/** Modules a role may open (holds the module's read permission). */
export const modulesFor = (db: DemoDB | null, role: Role): Module[] => modulesOf(permsFor(db, role));

export const canWith = (db: DemoDB | null, role: Role, m: Module, a: Action = "read") => permsFor(db, role).includes(`${m}:${a}` as Perm);

/** Department a role's data is restricted to, or null for institution-wide access. */
export const scopeFor = (role: Role): string | null => roleScope[role] ?? null;

/** Module that owns a case record. */
export function moduleOfCase(c: CaseRecord): Module {
  if (investmentKinds.includes(c.kind)) return "investment";
  if (helpdeskKinds.includes(c.kind)) return "helpdesk";
  if (tenantServiceKinds.includes(c.kind)) return "tenant-services";
  if (marketplaceKinds.includes(c.kind)) return "marketplace";
  return "hr";
}

/** Whether a staff role may see a case: it must read the owning module, and department-scoped roles only see their record types. */
export function caseVisible(db: DemoDB | null, role: Role, c: CaseRecord): boolean {
  const kinds = scopeKinds[role];
  if (kinds && !kinds.includes(c.kind)) {
    // A complaint is also a tenant-services record for the tenant services officer.
    return false;
  }
  return canWith(db, role, moduleOfCase(c)) || (c.kind === "complaint" && canWith(db, role, "tenant-services"));
}

/** Every account: seeded demo users plus accounts invited by the administrator. */
export function allAccounts(db: DemoDB | null): DemoUser[] {
  const seeded = demoUsers.map((u) => effectiveUser(db, u));
  const invited: DemoUser[] = (db?.users ?? [])
    .filter((x) => x.invited && x.name && x.email && isRole(x.role))
    .map((x) => ({ id: x.id, name: x.name!, email: x.email!, role: x.role as Role, department: x.department, title: roleLabels[x.role as Role], active: x.active, mfa: x.mfa, lastLogin: "" }));
  return [...seeded, ...invited];
}

/** A seeded user with the role, status and MFA setting the administrator has set. */
export function effectiveUser(db: DemoDB | null, u: DemoUser): DemoUser {
  const s = db?.users.find((x) => x.id === u.id);
  if (!s) return u;
  return { ...u, active: s.active, mfa: s.mfa, role: isRole(s.role) ? s.role : u.role };
}

export const findAccount = (db: DemoDB | null, idOrEmail: string) => {
  const k = idOrEmail.trim().toLowerCase();
  return allAccounts(db).find((u) => u.id === idOrEmail || u.email.toLowerCase() === k);
};

export const needsMfa = (u: DemoUser) => u.mfa && isStaff(u.role);

/** Admin route prefix → module that unlocks it. Longest prefix wins. */
const routeModules: [string, Module][] = [
  ["/admin/investment", "investment"],
  ["/admin/sheds", "investment"],
  ["/admin/tenant-services", "tenant-services"],
  ["/admin/tenants", "tenant-services"],
  ["/admin/infrastructure", "infrastructure"],
  ["/admin/helpdesk", "helpdesk"],
  ["/admin/marketplace", "marketplace"],
  ["/admin/cms", "cms"],
  ["/admin/hr", "hr"],
  ["/admin/finance", "finance"],
  ["/admin/reports", "reports"],
  ["/admin/users", "users"],
  ["/admin/roles", "users"],
  ["/admin/audit", "audit"],
];

export function moduleForPath(path: string): Module | null {
  const hit = routeModules.find(([p]) => path === p || path.startsWith(`${p}/`));
  return hit ? hit[1] : null;
}

/** Claims sent to the session cookie for an account (see session.ts). */
export const sessionClaims = (u: DemoUser) => ({ role: u.role, name: u.name, email: u.email, department: u.department });
