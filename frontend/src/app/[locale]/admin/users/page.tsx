"use client";

import { KeyRound, ShieldCheck, UserMinus, UserPlus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Drawer, MenuItem, MenuSep, useConfirm } from "@/components/app/kit";
import { useSession } from "@/components/portal/session";
import { Btn, DataTable, DL, Field, fmtDateTime, Input, Kpi, KpiGrid, Modal, PageHeader, Select, Skeleton } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { allAccounts, canWith } from "@/lib/auth/access";
import { roleScope } from "@/lib/auth/permissions";
import { isStaff, roleLabels, type DemoUser, type Role } from "@/lib/auth/roles";
import { inviteUser, updateUser, useDB } from "@/lib/db/store";

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

function Inner() {
  const db = useDB();
  const me = useSession();
  const confirm = useConfirm();
  const q = useSearchParams().get("q") ?? "";
  const [invite, setInvite] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", role: "content-editor", department: "" });
  const [error, setError] = useState("");
  if (!db) return <Skeleton />;
  const canEdit = me.role === "system-admin" && canWith(db, me.role, "users", "update");
  const rows = allAccounts(db);
  const staff = rows.filter((u) => isStaff(u.role));
  const sel = rows.find((u) => u.id === openId) ?? null;

  const submitInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Enter the person's full name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError("Enter a valid email address.");
    const res = inviteUser(form, me);
    if (!res.ok) return setError(res.error);
    setInvite(false);
    setError("");
    setForm({ name: "", email: "", role: "content-editor", department: "" });
    toast.success(`Account created for ${form.name}`, { description: `Sign-in instructions sent to ${form.email}.` });
  };

  const setActive = async (u: DemoUser, active: boolean) => {
    if (!active && !(await confirm({ title: `Suspend ${u.name}?`, body: "They are signed out and locked out immediately until the account is reactivated.", confirmLabel: "Suspend account" }))) return;
    updateUser(u.id, { active }, me);
    toast.success(active ? `${u.name} reactivated` : `${u.name} suspended`);
  };
  const resetPassword = (u: DemoUser) => toast.success("Password reset link sent", { description: u.email });

  return (
    <div>
      <PageHeader
        title="Users"
        description={canEdit ? "Staff and external accounts. Suspensions apply immediately; role and MFA changes apply at the next sign-in. Every change is audited." : "Staff and external accounts. Only the System Administrator can change roles, suspend accounts or invite users."}
        actions={
          canEdit && (
            <Btn onClick={() => setInvite(true)}>
              <UserPlus className="size-4" /> Invite user
            </Btn>
          )
        }
      />
      <KpiGrid cols={4}>
        <Kpi label="Accounts" value={rows.length} sub={`${staff.length} staff · ${rows.length - staff.length} external`} />
        <Kpi label="Active" value={rows.filter((u) => u.active).length} />
        <Kpi label="Suspended" value={rows.filter((u) => !u.active).length} tone={rows.some((u) => !u.active) ? "danger" : undefined} />
        <Kpi label="MFA coverage (staff)" value={`${Math.round((staff.filter((u) => u.mfa).length / staff.length) * 100)}%`} />
      </KpiGrid>
      <div className="mt-5">
        <DataTable<DemoUser>
          rows={rows}
          getRowId={(u) => u.id}
          pageSize={10}
          exportName="users"
          initialQuery={q}
          searchPlaceholder="Search name or email"
          onRowClick={(u) => setOpenId(u.id)}
          columns={[
            {
              key: "n",
              header: "User",
              cell: (u) => (
                <span className="flex items-center gap-3">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-[11.5px] font-semibold text-ink-soft">
                    {initials(u.name)}
                  </span>
                  <span>
                    <span className="block font-medium">{u.name}</span>
                    <span className="text-[12px] text-muted">{u.email}</span>
                  </span>
                </span>
              ),
              value: (u) => `${u.name} ${u.email}`,
              sortable: true,
            },
            { key: "r", header: "Role", cell: (u) => roleLabels[u.role], value: (u) => roleLabels[u.role], sortable: true },
            { key: "o", header: "Department / company", cell: (u) => <span className="text-muted">{u.org ?? u.department ?? "—"}</span>, value: (u) => u.org ?? u.department ?? "" },
            { key: "m", header: "MFA", cell: (u) => (u.mfa ? <StatusChip tone="success">On</StatusChip> : <StatusChip tone="neutral">Off</StatusChip>), value: (u) => (u.mfa ? "on" : "off") },
            { key: "l", header: "Last sign-in", cell: (u) => <span className="num whitespace-nowrap text-muted">{u.lastLogin ? fmtDateTime(u.lastLogin) : "Invited"}</span>, value: (u) => u.lastLogin, sortable: true },
            { key: "s", header: "Status", cell: (u) => <StatusChip tone={u.active ? "success" : "danger"}>{u.active ? "Active" : "Suspended"}</StatusChip>, value: (u) => (u.active ? "active" : "suspended") },
          ]}
          filters={[
            { key: "r", label: "Role", options: Object.keys(roleLabels), match: (u, v) => u.role === v },
            { key: "s", label: "Status", options: ["active", "suspended"], match: (u, v) => (v === "active") === u.active },
          ]}
          rowActions={(u) => (
            <>
              <MenuItem onSelect={() => setOpenId(u.id)}>View details</MenuItem>
              {canEdit && u.id !== me.id && (
                <>
                  <MenuItem onSelect={() => resetPassword(u)}>
                    <KeyRound className="size-3.5" /> Send password reset
                  </MenuItem>
                  <MenuSep />
                  <MenuItem danger={u.active} onSelect={() => setActive(u, !u.active)}>
                    <UserMinus className="size-3.5" /> {u.active ? "Suspend account" : "Reactivate account"}
                  </MenuItem>
                </>
              )}
            </>
          )}
          bulkActions={
            canEdit
              ? [
                  {
                    label: "Require MFA",
                    icon: ShieldCheck,
                    confirm: "Require multi-factor authentication for the selected staff accounts?",
                    run: (s) => {
                      const staffSel = s.filter((u) => isStaff(u.role) && !u.mfa);
                      staffSel.forEach((u) => updateUser(u.id, { mfa: true }, me));
                      toast.success(`MFA required for ${staffSel.length} ${staffSel.length === 1 ? "account" : "accounts"}`);
                    },
                  },
                  {
                    label: "Suspend",
                    icon: UserMinus,
                    danger: true,
                    confirm: "Suspend the selected accounts?",
                    run: (s) => {
                      const t = s.filter((u) => u.id !== me.id && u.active);
                      t.forEach((u) => updateUser(u.id, { active: false }, me));
                      toast.success(`${t.length} ${t.length === 1 ? "account" : "accounts"} suspended`);
                    },
                  },
                ]
              : undefined
          }
        />
      </div>

      <Drawer
        open={!!sel}
        onOpenChange={(o) => !o && setOpenId(null)}
        title={sel?.name}
        description={sel?.email}
        footer={
          sel && canEdit && sel.id !== me.id ? (
            <>
              <Btn variant="outline" size="sm" onClick={() => resetPassword(sel)}>
                <KeyRound className="size-3.5" /> Send password reset
              </Btn>
              <Btn variant={sel.active ? "danger" : "primary"} size="sm" onClick={() => setActive(sel, !sel.active)}>
                {sel.active ? "Suspend account" : "Reactivate account"}
              </Btn>
            </>
          ) : undefined
        }
      >
        {sel && (
          <div className="space-y-6">
            <DL
              items={[
                { label: "Status", value: <StatusChip tone={sel.active ? "success" : "danger"}>{sel.active ? "Active" : "Suspended"}</StatusChip> },
                { label: "Last sign-in", value: sel.lastLogin ? fmtDateTime(sel.lastLogin) : "Not yet signed in" },
                { label: sel.org ? "Company" : "Department", value: sel.org ?? sel.department },
                { label: "Title", value: sel.title },
                { label: "Data scope", value: isStaff(sel.role) ? (roleScope[sel.role] ? `${roleScope[sel.role]} department` : "Institution-wide") : "Own records only" },
                { label: "Phone", value: sel.phone },
              ]}
            />
            <section>
              <h3 className="text-[13.5px] font-semibold">Access</h3>
              {canEdit && sel.id !== me.id ? (
                <div className="mt-3 space-y-4">
                  <Field label="Role" htmlFor="u-role" hint="Takes effect at the next sign-in.">
                    <Select
                      id="u-role"
                      value={sel.role}
                      onChange={(e) => {
                        updateUser(sel.id, { role: e.target.value }, me);
                        toast.success(`${sel.name} is now ${roleLabels[e.target.value as Role]}`);
                      }}
                      options={Object.entries(roleLabels).map(([value, label]) => ({ value, label }))}
                    />
                  </Field>
                  {isStaff(sel.role) && (
                    <label className="flex items-start gap-3 rounded-[5px] border border-rule px-3.5 py-3">
                      <input
                        type="checkbox"
                        checked={sel.mfa}
                        onChange={() => {
                          updateUser(sel.id, { mfa: !sel.mfa }, me);
                          toast.success(sel.mfa ? "MFA turned off" : "MFA required at next sign-in");
                        }}
                        className="mt-0.5 size-4 accent-[var(--gg-primary)]"
                      />
                      <span>
                        <span className="block text-[13.5px] font-medium">Require multi-factor authentication</span>
                        <span className="text-[12.5px] text-muted">A one-time code is required at every sign-in.</span>
                      </span>
                    </label>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-[13.5px] text-muted">
                  {roleLabels[sel.role]} · MFA {sel.mfa ? "on" : "off"}
                  {sel.id === me.id && " · You can't change your own access."}
                </p>
              )}
            </section>
          </div>
        )}
      </Drawer>

      <Modal open={invite} onOpenChange={setInvite} title="Invite user" description="The account is active immediately. The user receives an email with sign-in instructions.">
        <form className="space-y-4" onSubmit={submitInvite} noValidate>
          <Field label="Full name" htmlFor="iv-n" required>
            <Input id="iv-n" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Email" htmlFor="iv-e" required>
            <Input id="iv-e" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Role" htmlFor="iv-r">
            <Select id="iv-r" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} options={Object.entries(roleLabels).map(([value, label]) => ({ value, label }))} />
          </Field>
          <Field label="Department" htmlFor="iv-d">
            <Input id="iv-d" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </Field>
          {error && (
            <p role="alert" className="text-[13px] text-danger">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Btn type="button" variant="outline" onClick={() => setInvite(false)}>
              Cancel
            </Btn>
            <Btn type="submit">Create account</Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
