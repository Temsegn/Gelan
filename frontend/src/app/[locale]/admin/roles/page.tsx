"use client";

import { toast } from "sonner";
import { useSession } from "@/components/portal/session";
import { Btn, PageHeader, Skeleton } from "@/components/portal/ui";
import { roleLabels, roleModules, staffRoles, type Module, type Role } from "@/lib/auth/roles";
import { setRolePerms, useDB } from "@/lib/db/store";

const modules: { id: Module; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "investment", label: "Investment" },
  { id: "tenant-services", label: "Tenant services" },
  { id: "infrastructure", label: "Infrastructure" },
  { id: "helpdesk", label: "Helpdesk" },
  { id: "marketplace", label: "Marketplace" },
  { id: "cms", label: "CMS edit" },
  { id: "cms-approve", label: "CMS approve" },
  { id: "hr", label: "HR" },
  { id: "finance", label: "Finance" },
  { id: "reports", label: "Reports" },
  { id: "users", label: "Users" },
  { id: "audit", label: "Audit" },
];

export default function Page() {
  const db = useDB();
  const me = useSession();
  if (!db) return <Skeleton />;
  const editable = me.role === "system-admin";
  const perms = (r: Role) => (db.rolePerms[r] as Module[] | undefined) ?? roleModules[r];
  const external: Role[] = ["investor", "tenant", "supplier"];
  return (
    <div>
      <PageHeader title="Roles & permissions" description={editable ? "Module access per role. Changes take effect immediately for the menu and page access of every user in that role, and are recorded in the audit log." : "Module access per role. Only the System Administrator can change this matrix."} actions={editable && <Btn variant="outline" onClick={() => toast.success("Permission matrix saved")}>Save matrix</Btn>} />
      <div className="overflow-x-auto border border-rule bg-white">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-rule bg-paper/60">
              <th scope="col" className="sticky left-0 bg-paper px-4 py-3 text-left text-[12px] font-medium uppercase tracking-[0.08em] text-subtle">Role</th>
              {modules.map((m) => (
                <th key={m.id} scope="col" className="px-2 py-3 text-center text-[11px] font-medium uppercase tracking-[0.06em] text-subtle">{m.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {staffRoles.map((r) => (
              <tr key={r} className="border-b border-rule last:border-0 hover:bg-paper/50">
                <th scope="row" className="sticky left-0 bg-white px-4 py-2.5 text-left font-medium">{roleLabels[r]}</th>
                {modules.map((m) => {
                  const on = perms(r).includes(m.id);
                  return (
                    <td key={m.id} className="px-2 py-2.5 text-center">
                      <input
                        type="checkbox"
                        aria-label={`${roleLabels[r]} — ${m.label}`}
                        checked={on}
                        disabled={!editable || r === "system-admin"}
                        onChange={() => setRolePerms(r, on ? perms(r).filter((x) => x !== m.id) : [...perms(r), m.id], me)}
                        className="size-4 accent-[var(--gg-primary)]"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mb-3 mt-10 font-serif text-[22px] font-semibold">External roles</h2>
      <ul className="divide-y divide-rule border border-rule bg-white text-[14px]">
        {external.map((r) => (
          <li key={r} className="grid gap-1 px-5 py-3 md:grid-cols-[260px_1fr]">
            <span className="font-medium">{roleLabels[r]}</span>
            <span className="text-muted">{r === "investor" ? "Investor Portal — own inquiries, applications, requests and messages only" : r === "tenant" ? "Tenant Portal — own company, facility, requests, billing" : "B2B Marketplace — own products, received inquiries and connections"}</span>
          </li>
        ))}
        <li className="grid gap-1 px-5 py-3 md:grid-cols-[260px_1fr]">
          <span className="font-medium">Public website visitor</span>
          <span className="text-muted">Public pages, inquiry and helpdesk forms, tracking by reference + email</span>
        </li>
      </ul>
    </div>
  );
}
