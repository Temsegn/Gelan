/**
 * Granular permissions: module × action, plus a data scope per role.
 *
 * A permission is the string `${module}:${action}` — the same key the NestJS guards will check.
 * The UI only hides what a role cannot use; the backend remains the security boundary.
 */
import type { CaseKind } from "@/lib/cases";
import type { Module, Role } from "./roles";

export type Action = "read" | "create" | "update" | "delete" | "approve" | "export" | "assign";
export type Perm = `${Module}:${Action}`;

export const actions: { id: Action; label: string; short: string }[] = [
  { id: "read", label: "Read", short: "R" },
  { id: "create", label: "Create", short: "C" },
  { id: "update", label: "Update", short: "U" },
  { id: "delete", label: "Delete", short: "D" },
  { id: "approve", label: "Approve", short: "A" },
  { id: "export", label: "Export", short: "E" },
  { id: "assign", label: "Assign", short: "S" },
];

/** Modules in the order the matrix shows them, with the actions that apply to each. */
export const moduleDefs: { id: Module; label: string; actions: Action[] }[] = [
  { id: "dashboard", label: "Management dashboard", actions: ["read", "export"] },
  { id: "investment", label: "Investment", actions: ["read", "create", "update", "delete", "approve", "export", "assign"] },
  { id: "tenant-services", label: "Resident company services", actions: ["read", "create", "update", "delete", "approve", "export", "assign"] },
  { id: "infrastructure", label: "Infrastructure", actions: ["read", "create", "update", "export"] },
  { id: "helpdesk", label: "Helpdesk", actions: ["read", "create", "update", "delete", "export", "assign"] },
  { id: "marketplace", label: "Marketplace", actions: ["read", "update", "approve", "export"] },
  { id: "cms", label: "Content (CMS)", actions: ["read", "create", "update", "delete", "approve"] },
  { id: "hr", label: "Human resources", actions: ["read", "create", "update", "approve", "export"] },
  { id: "finance", label: "Finance", actions: ["read", "create", "update", "approve", "export"] },
  { id: "reports", label: "Reports", actions: ["read", "export"] },
  { id: "users", label: "Users & roles", actions: ["read", "create", "update", "delete"] },
  { id: "audit", label: "Audit log", actions: ["read", "export"] },
];

export const moduleLabel = (m: Module) => moduleDefs.find((d) => d.id === m)?.label ?? m;

const every = (m: Module): Perm[] => (moduleDefs.find((d) => d.id === m)?.actions ?? []).map((a) => `${m}:${a}` as Perm);
const p = (m: Module, ...a: Action[]): Perm[] => a.map((x) => `${m}:${x}` as Perm);

export const allPerms: Perm[] = moduleDefs.flatMap((d) => every(d.id));

/** Default permission sets. The System Administrator changes these in Roles & permissions. */
export const defaultPerms: Record<Role, Perm[]> = {
  "system-admin": allPerms,
  executive: [
    ...p("dashboard", "read", "export"),
    ...p("investment", "read", "export"),
    ...p("tenant-services", "read", "export"),
    ...p("infrastructure", "read"),
    ...p("helpdesk", "read"),
    ...p("marketplace", "read"),
    ...p("reports", "read", "export"),
  ],
  "web-admin": [...p("dashboard", "read"), ...every("cms"), ...p("marketplace", "read", "approve"), ...p("reports", "read"), ...p("audit", "read")],
  "content-editor": [...p("dashboard", "read"), ...p("cms", "read", "create", "update")],
  "content-approver": [...p("dashboard", "read"), ...p("cms", "read", "update", "approve")],
  "investment-officer": [...p("dashboard", "read"), ...every("investment"), ...p("reports", "read", "export")],
  "tenant-officer": [...p("dashboard", "read"), ...every("tenant-services"), ...p("marketplace", "read", "update", "approve"), ...p("reports", "read")],
  "infrastructure-officer": [...p("dashboard", "read"), ...every("infrastructure"), ...p("tenant-services", "read", "update"), ...p("reports", "read")],
  "support-officer": [...p("dashboard", "read"), ...every("helpdesk"), ...p("reports", "read")],
  "hr-officer": [...p("dashboard", "read"), ...every("hr")],
  "finance-officer": [...p("dashboard", "read"), ...every("finance"), ...p("reports", "read", "export")],
  investor: [],
  tenant: [],
  supplier: [],
};

/**
 * Data scope. "department" roles only see records owned by their department,
 * even inside a module they can open (e.g. an infrastructure officer in Resident company services
 * sees utility and maintenance requests, not complaints).
 */
export const roleScope: Partial<Record<Role, string>> = {
  "investment-officer": "Investment",
  "tenant-officer": "Resident Company Services",
  "infrastructure-officer": "Infrastructure",
  "support-officer": "Customer Service",
  "hr-officer": "Human Resources",
  "finance-officer": "Finance",
};

/** Record types a department-scoped role works on. Roles not listed see every record in their modules. */
export const scopeKinds: Partial<Record<Role, CaseKind[]>> = {
  "investment-officer": ["investment-inquiry", "investment-application"],
  "tenant-officer": ["utility-request", "maintenance-request", "service-request", "complaint", "profile-update", "product-inquiry", "connection"],
  "infrastructure-officer": ["utility-request", "maintenance-request"],
  "support-officer": ["ticket", "complaint"],
  "hr-officer": ["leave"],
  "finance-officer": [],
};

export const modulesOf = (perms: Perm[]): Module[] => Array.from(new Set(perms.filter((x) => x.endsWith(":read")).map((x) => x.split(":")[0] as Module)));
