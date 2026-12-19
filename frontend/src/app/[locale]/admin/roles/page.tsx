"use client";

import { Check, Lock, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/app/kit";
import { useSession } from "@/components/portal/session";
import { Btn, PageHeader, Panel, Skeleton } from "@/components/portal/ui";
import { allAccounts, canWith, permsFor } from "@/lib/auth/access";
import { actions, defaultPerms, moduleDefs, roleScope, type Action, type Perm } from "@/lib/auth/permissions";
import { roleLabels, staffRoles, type Role } from "@/lib/auth/roles";
import { setRolePerms, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";

const roleSummary: Partial<Record<Role, string>> = {
  "system-admin": "Configures the platform, manages users, roles and permissions. Always holds every permission.",
  "web-admin": "Administers the public website: content, menus, media and marketplace listings.",
  "content-editor": "Creates and updates website content. Cannot publish.",
  "content-approver": "Reviews and approves content for publication.",
  "investment-officer": "Handles investment inquiries, applications and shed allocation.",
  "tenant-officer": "Handles resident company operations, service requests and profile approvals.",
  "infrastructure-officer": "Operates utilities and works on utility and maintenance requests.",
  "support-officer": "Manages helpdesk tickets and complaints.",
  "hr-officer": "Manages leave approvals and employee records.",
  "finance-officer": "Accesses authorised billing and financial functions.",
  executive: "Reads institutional indicators and executive reports across departments.",
};

export default function Page() {
  const db = useDB();
  const me = useSession();
  const confirm = useConfirm();
  const [role, setRole] = useState<Role>("investment-officer");
  if (!db) return <Skeleton />;

  const editable = canWith(db, me.role, "users", "update") && me.role === "system-admin";
  const locked = role === "system-admin";
  const perms = permsFor(db, role);
  const has = (p: Perm) => perms.includes(p);
  const changed = !!db.rolePerms[role];
  const members = allAccounts(db).filter((u) => u.role === role);

  const toggle = (m: (typeof moduleDefs)[number], a: Action) => {
    const key = `${m.id}:${a}` as Perm;
    let next: Perm[];
    let change: string;
    if (has(key)) {
      // Removing read removes the whole module.
      next = a === "read" ? perms.filter((x) => !x.startsWith(`${m.id}:`)) : perms.filter((x) => x !== key);
      change = a === "read" ? `revoked ${m.id} (all actions)` : `revoked ${key}`;
    } else {
      // Any action implies read.
      next = Array.from(new Set([...perms, key, `${m.id}:read` as Perm]));
      change = `granted ${key}`;
    }
    setRolePerms(role, next, me, change);
    toast.success(`${roleLabels[role]}: ${change}`, { description: "Applies immediately to every account in this role." });
  };

  const reset = async () => {
    if (!(await confirm({ title: `Reset ${roleLabels[role]} to default permissions?`, body: "Any changes made to this role will be discarded. This is recorded in the audit log.", confirmLabel: "Reset permissions" }))) return;
    setRolePerms(role, defaultPerms[role], me, "reset to defaults");
    toast.success("Permissions reset to defaults");
  };

  return (
    <div>
      <PageHeader
        title="Roles & permissions"
        description={editable ? "Module and action permissions per role. Changes apply immediately to navigation, pages and actions, and are recorded in the audit log." : "Module and action permissions per role. Only the System Administrator can change them."}
      />

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Panel title="Staff roles" bodyClass="p-1.5">
          <ul role="listbox" aria-label="Roles">
            {staffRoles.map((r) => {
              const n = allAccounts(db).filter((u) => u.role === r).length;
              return (
                <li key={r}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={role === r}
                    onClick={() => setRole(r)}
                    className={cn("flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[13.5px]", role === r ? "bg-primary-tint font-medium text-primary" : "hover:bg-paper")}
                  >
                    <span className="truncate">{roleLabels[r]}</span>
                    <span className="num text-[12px] text-muted">{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="min-w-0 space-y-5">
          <Panel
            title={roleLabels[role]}
            sub={roleSummary[role]}
            actions={
              editable && !locked && changed ? (
                <Btn size="sm" variant="outline" onClick={reset}>
                  <RotateCcw className="size-3.5" /> Reset to defaults
                </Btn>
              ) : undefined
            }
            bodyClass="p-0"
          >
            <div className="flex flex-wrap gap-x-8 gap-y-2 border-b border-rule px-5 py-3 text-[12.5px]">
              <span>
                <span className="text-muted">Data scope </span>
                <span className="font-medium">{roleScope[role] ? `${roleScope[role]} department only` : "Institution-wide"}</span>
              </span>
              <span>
                <span className="text-muted">Accounts </span>
                <span className="font-medium">{members.length ? members.map((u) => u.name).join(", ") : "None"}</span>
              </span>
              {changed && !locked && <span className="font-medium text-warning">Modified from defaults</span>}
              {locked && (
                <span className="inline-flex items-center gap-1 text-muted">
                  <Lock className="size-3" /> Fixed — the System Administrator always holds every permission
                </span>
              )}
            </div>
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[720px] text-[13px]">
                <thead>
                  <tr className="border-b border-rule bg-[#fafbfa] text-[12px] text-muted">
                    <th scope="col" className="px-5 py-2 text-left font-medium">Module</th>
                    {actions.map((a) => (
                      <th key={a.id} scope="col" className="w-[78px] px-2 py-2 text-center font-medium">
                        {a.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {moduleDefs.map((m) => {
                    const on = has(`${m.id}:read` as Perm);
                    return (
                      <tr key={m.id} className="border-b border-rule last:border-0 hover:bg-[#f7f9f8]">
                        <th scope="row" className={cn("px-5 py-2 text-left font-medium", !on && "font-normal text-muted")}>
                          {m.label}
                        </th>
                        {actions.map((a) => {
                          if (!m.actions.includes(a.id))
                            return (
                              <td key={a.id} className="px-2 py-2 text-center text-rule-strong" aria-label="Not applicable">
                                —
                              </td>
                            );
                          const key = `${m.id}:${a.id}` as Perm;
                          const checked = has(key);
                          return (
                            <td key={a.id} className="px-2 py-1.5 text-center">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`${roleLabels[role]} — ${m.label}: ${a.label}`}
                                disabled={!editable || locked}
                                onClick={() => toggle(m, a.id)}
                                className={cn(
                                  "mx-auto grid size-[22px] place-items-center rounded-md border transition-colors",
                                  checked ? "border-primary bg-primary text-white" : "border-rule-strong bg-white hover:border-primary/60",
                                  (!editable || locked) && "cursor-not-allowed opacity-70",
                                )}
                              >
                                {checked && <Check className="size-3.5" strokeWidth={2.5} />}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="External roles" sub="Self-service accounts never receive back-office permissions." bodyClass="p-0">
            <ul className="divide-y divide-rule text-[13.5px]">
              {(
                [
                  ["Registered Investor", "Investor Portal — own inquiries, applications, requests and messages only"],
                  ["Registered Resident Company", "Company Portal — own company, facility, requests and billing"],
                  ["Manufacturer / Supplier", "B2B Marketplace — own products, received inquiries and connections"],
                  ["Public website visitor", "Public pages, inquiry and helpdesk forms, tracking by reference and email"],
                ] as const
              ).map(([r, d]) => (
                <li key={r} className="grid gap-1 px-5 py-2.5 md:grid-cols-[220px_1fr]">
                  <span className="font-medium">{r}</span>
                  <span className="text-muted">{d}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <p className="text-[12.5px] text-muted">The interface reflects these permissions; the server enforces the same rules on every request.</p>
        </div>
      </div>
    </div>
  );
}
