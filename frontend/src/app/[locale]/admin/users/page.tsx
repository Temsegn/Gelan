"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/portal/session";
import { Btn, DataTable, Field, fmtDateTime, Input, Modal, PageHeader, Select, Skeleton } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { can, demoUsers, roleLabels, type DemoUser, type Role } from "@/lib/auth/roles";
import { updateUser, useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const me = useSession();
  const [invite, setInvite] = useState(false);
  if (!db) return <Skeleton />;
  const canEdit = can(me.role, "users") && me.role === "system-admin";
  const state = (u: DemoUser) => db.users.find((x) => x.id === u.id) ?? { active: u.active, role: u.role, mfa: u.mfa };
  return (
    <div>
      <PageHeader title="Users" description="Accounts for staff and external users. Role changes and deactivations are recorded in the audit log." actions={canEdit && <Btn onClick={() => setInvite(true)}>Invite user</Btn>} />
      <DataTable<DemoUser>
        rows={demoUsers}
        pageSize={20}
        exportName="users"
        columns={[
          { key: "n", header: "User", cell: (u) => <span><span className="block font-medium">{u.name}</span><span className="text-[12px] text-muted">{u.email}</span></span>, value: (u) => `${u.name} ${u.email}`, sortable: true },
          {
            key: "r",
            header: "Role",
            cell: (u) =>
              canEdit && u.id !== me.id ? (
                <select aria-label={`Role for ${u.name}`} value={state(u).role} onChange={(e) => { updateUser(u.id, { role: e.target.value }, me); toast.success("Role updated"); }} className="h-8 max-w-[220px] border border-rule-strong bg-white px-2 text-[13px]">
                  {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              ) : (
                roleLabels[state(u).role as Role]
              ),
            value: (u) => roleLabels[state(u).role as Role],
          },
          { key: "o", header: "Organisation", cell: (u) => u.org ?? u.department, value: (u) => u.org ?? u.department ?? "" },
          { key: "m", header: "MFA", cell: (u) => (state(u).mfa ? <StatusChip tone="success">On</StatusChip> : <StatusChip tone="neutral">Off</StatusChip>), value: (u) => (state(u).mfa ? "on" : "off") },
          { key: "l", header: "Last sign-in", cell: (u) => <span className="whitespace-nowrap text-muted">{fmtDateTime(u.lastLogin)}</span>, value: (u) => u.lastLogin, sortable: true },
          { key: "s", header: "Status", cell: (u) => <StatusChip tone={state(u).active ? "success" : "danger"}>{state(u).active ? "Active" : "Suspended"}</StatusChip>, value: (u) => (state(u).active ? "active" : "suspended") },
          {
            key: "a",
            header: "",
            cell: (u) =>
              canEdit && u.id !== me.id ? (
                <span className="flex gap-2">
                  <Btn size="sm" variant="outline" onClick={() => { updateUser(u.id, { active: !state(u).active }, me); toast.success(state(u).active ? "User suspended" : "User reactivated"); }}>{state(u).active ? "Suspend" : "Activate"}</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => toast.success(`Password reset link sent to ${u.email}`)}>Reset password</Btn>
                </span>
              ) : null,
          },
        ]}
        filters={[{ key: "r", label: "Role", options: Object.keys(roleLabels), match: (u, v) => state(u).role === v }]}
      />
      <Modal open={invite} onOpenChange={setInvite} title="Invite user" description="The user receives an email to set a password. Staff roles require MFA.">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setInvite(false); toast.success("Invitation sent"); }}>
          <Field label="Full name" htmlFor="iv-n" required><Input id="iv-n" required /></Field>
          <Field label="Email" htmlFor="iv-e" required><Input id="iv-e" type="email" required /></Field>
          <Field label="Role" htmlFor="iv-r"><Select id="iv-r" options={Object.entries(roleLabels).map(([value, label]) => ({ value, label }))} /></Field>
          <Btn type="submit" variant="ink">Send invitation</Btn>
        </form>
      </Modal>
    </div>
  );
}
