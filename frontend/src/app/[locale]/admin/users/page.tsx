"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/portal/session";
import { Btn, DataTable, Field, fmtDateTime, Input, Modal, PageHeader, Select, Skeleton } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { allAccounts } from "@/lib/auth/access";
import { isStaff, roleLabels, type DemoUser, type Role } from "@/lib/auth/roles";
import { inviteUser, updateUser, useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const me = useSession();
  const [invite, setInvite] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "content-editor", department: "" });
  const [error, setError] = useState("");
  if (!db) return <Skeleton />;
  const canEdit = me.role === "system-admin";
  const rows = allAccounts(db);

  const submitInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const res = inviteUser(form, me);
    if (!res.ok) return setError(res.error);
    setInvite(false);
    setError("");
    setForm({ name: "", email: "", role: "content-editor", department: "" });
    toast.success(`${form.name} can now sign in with ${form.email} and password Demo@1234`);
  };

  return (
    <div>
      <PageHeader
        title="Users"
        description={canEdit ? "Accounts for staff and external users. Role changes, suspensions and MFA take effect at the user's next sign-in; suspended users are locked out immediately. All changes are audited." : "Accounts for staff and external users. Only the System Administrator can change roles, suspend accounts or invite users."}
        actions={canEdit && <Btn onClick={() => setInvite(true)}>Invite user</Btn>}
      />
      <DataTable<DemoUser>
        rows={rows}
        pageSize={20}
        exportName="users"
        columns={[
          { key: "n", header: "User", cell: (u) => <span><span className="block font-medium">{u.name}</span><span className="text-[12px] text-muted">{u.email}</span></span>, value: (u) => `${u.name} ${u.email}`, sortable: true },
          {
            key: "r",
            header: "Role",
            cell: (u) =>
              canEdit && u.id !== me.id ? (
                <select aria-label={`Role for ${u.name}`} value={u.role} onChange={(e) => { updateUser(u.id, { role: e.target.value }, me); toast.success(`${u.name} is now ${roleLabels[e.target.value as Role]}`); }} className="h-8 max-w-[220px] border border-rule-strong bg-white px-2 text-[13px]">
                  {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              ) : (
                roleLabels[u.role]
              ),
            value: (u) => roleLabels[u.role],
          },
          { key: "o", header: "Organisation", cell: (u) => u.org ?? u.department ?? "—", value: (u) => u.org ?? u.department ?? "" },
          {
            key: "m",
            header: "MFA",
            cell: (u) =>
              canEdit && isStaff(u.role) && u.id !== me.id ? (
                <button type="button" onClick={() => { updateUser(u.id, { mfa: !u.mfa }, me); toast.success(u.mfa ? "MFA turned off" : "MFA required at next sign-in"); }} aria-label={`Toggle MFA for ${u.name}`}>
                  {u.mfa ? <StatusChip tone="success">On</StatusChip> : <StatusChip tone="neutral">Off</StatusChip>}
                </button>
              ) : u.mfa ? <StatusChip tone="success">On</StatusChip> : <StatusChip tone="neutral">Off</StatusChip>,
            value: (u) => (u.mfa ? "on" : "off"),
          },
          { key: "l", header: "Last sign-in", cell: (u) => <span className="whitespace-nowrap text-muted">{u.lastLogin ? fmtDateTime(u.lastLogin) : "Invited"}</span>, value: (u) => u.lastLogin, sortable: true },
          { key: "s", header: "Status", cell: (u) => <StatusChip tone={u.active ? "success" : "danger"}>{u.active ? "Active" : "Suspended"}</StatusChip>, value: (u) => (u.active ? "active" : "suspended") },
          {
            key: "a",
            header: "",
            cell: (u) =>
              canEdit && u.id !== me.id ? (
                <span className="flex gap-2">
                  <Btn size="sm" variant="outline" onClick={() => { updateUser(u.id, { active: !u.active }, me); toast.success(u.active ? `${u.name} suspended` : `${u.name} reactivated`); }}>{u.active ? "Suspend" : "Activate"}</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => toast.success(`Password reset link sent to ${u.email}`)}>Reset password</Btn>
                </span>
              ) : null,
          },
        ]}
        filters={[{ key: "r", label: "Role", options: Object.keys(roleLabels), match: (u, v) => u.role === v }]}
      />
      <Modal open={invite} onOpenChange={setInvite} title="Invite user" description="Creates the account straight away. The user signs in with their email and the password Demo@1234.">
        <form className="space-y-4" onSubmit={submitInvite}>
          <Field label="Full name" htmlFor="iv-n" required><Input id="iv-n" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Email" htmlFor="iv-e" required><Input id="iv-e" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Role" htmlFor="iv-r"><Select id="iv-r" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} options={Object.entries(roleLabels).map(([value, label]) => ({ value, label }))} /></Field>
          <Field label="Department" htmlFor="iv-d"><Input id="iv-d" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></Field>
          {error && <p role="alert" className="text-[14px] text-danger">{error}</p>}
          <Btn type="submit" variant="ink">Create account</Btn>
        </form>
      </Modal>
    </div>
  );
}
