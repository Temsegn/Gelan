/**
 * Effective access rules: the static role defaults in roles.ts, overridden by what the
 * System Administrator changes in /admin/users and /admin/roles (kept in the demo store).
 * The NestJS backend will own this; the shape stays the same.
 */
import type { DemoDB } from "@/mocks/data/portal";
import { demoUsers, isStaff, roleLabels, roleModules, type DemoUser, type Module, type Role } from "./roles";

export const isRole = (r: string): r is Role => r in roleLabels;

/** Modules a role may use, after any permission-matrix changes. System Administrator always has everything. */
export function modulesFor(db: DemoDB | null, role: Role): Module[] {
  if (role === "system-admin") return roleModules["system-admin"];
  return ((db?.rolePerms[role] as Module[] | undefined) ?? roleModules[role]) || [];
}

export const canWith = (db: DemoDB | null, role: Role, m: Module) => modulesFor(db, role).includes(m);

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
