"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { caseHref, markNotificationsRead, useDB } from "@/lib/db/store";
import { roleLabels } from "@/lib/auth/roles";
import { kindLabel } from "./cases";
import { useSession } from "./session";
import { Btn, Empty, Field, fmtAgo, fmtDateTime, Input, PageHeader, Panel, Select, Skeleton, Status, Textarea } from "./ui";
import { cn } from "@/lib/utils";

export function NotificationsPage() {
  const db = useDB();
  const user = useSession();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  if (!db) return <Skeleton />;
  const list = db.notifications.filter((n) => n.userId === user.id && (filter === "all" || !n.read));
  return (
    <div>
      <PageHeader title="Notifications" description="Status changes, messages and notices related to your account." actions={<Btn variant="outline" onClick={() => markNotificationsRead(user.id)}>Mark all as read</Btn>} />
      <div className="mb-4 flex gap-2 text-[13px]">
        {(["all", "unread"] as const).map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={cn("h-8 border px-3 capitalize", filter === f ? "border-ink bg-ink text-white" : "border-rule-strong")}>
            {f}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <Empty title="You're up to date" body="New notifications will appear here." />
      ) : (
        <ul className="divide-y divide-rule border border-rule bg-white">
          {list.map((n) => (
            <li key={n.id}>
              <Link href={n.href} onClick={() => markNotificationsRead(user.id, n.id)} className="flex items-start gap-4 px-5 py-4 hover:bg-paper/60">
                <span aria-hidden className={cn("mt-2 size-2 shrink-0", n.read ? "bg-transparent" : "bg-primary")} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[15px]", !n.read && "font-semibold")}>{n.title}</span>
                  <span className="block text-[14px] text-muted">{n.body}</span>
                </span>
                <span className="shrink-0 text-[12px] text-subtle">{fmtAgo(n.at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Conversations across a user's cases (owner or counterpart). */
export function MessagesPage({ as = "owner", description }: { as?: "owner" | "counterpart"; description?: string }) {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const cases = db.cases
    .filter((c) => (as === "owner" ? c.ownerId === user.id : c.counterpartId === user.id))
    .filter((c) => c.messages.some((m) => !m.internal))
    .sort((a, b) => (b.messages.at(-1)?.at ?? "").localeCompare(a.messages.at(-1)?.at ?? ""));
  return (
    <div>
      <PageHeader title="Messages" description={description ?? "Conversations with park offices, grouped by request."} />
      {cases.length === 0 ? (
        <Empty title="No conversations yet" body="Open any request or application to send a message to the responsible office." />
      ) : (
        <ul className="divide-y divide-rule border border-rule bg-white">
          {cases.map((c) => {
            const last = c.messages.filter((m) => !m.internal).at(-1)!;
            const unreadFromOffice = last.side === "staff" && as === "owner";
            return (
              <li key={c.ref}>
                <Link href={caseHref(c, as)} className="grid gap-1 px-5 py-4 hover:bg-paper/60 md:grid-cols-[1fr_auto] md:gap-6">
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-[15px] font-medium">
                      {unreadFromOffice && <span aria-label="Reply from office" className="size-1.5 bg-primary" />}
                      {c.title}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-subtle tabular">
                      {c.ref} · {kindLabel(c.kind)}
                    </span>
                    <span className="mt-1.5 block truncate text-[14px] text-muted">
                      <span className="text-ink-soft">{last.byName}:</span> {last.body}
                    </span>
                  </span>
                  <span className="flex items-start gap-4 md:flex-col md:items-end">
                    <Status s={c.status} />
                    <span className="text-[12px] text-subtle">{fmtDateTime(last.at)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Profile & security, shared by investor, tenant and supplier portals. */
export function ProfilePage({ title = "Profile", orgLabel = "Company", extra }: { title?: string; orgLabel?: string; extra?: React.ReactNode }) {
  const user = useSession();
  const [mfa, setMfa] = useState(user.mfa);
  return (
    <div>
      <PageHeader title={title} description="Keep your contact details current. Changes to company information may require approval." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title="Account details">
          <form
            className="grid gap-5 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Profile saved");
            }}
          >
            <Field label="Full name" htmlFor="p-n">
              <Input id="p-n" defaultValue={user.name} />
            </Field>
            <Field label="Job title" htmlFor="p-t">
              <Input id="p-t" defaultValue={user.title} />
            </Field>
            <Field label={orgLabel} htmlFor="p-o">
              <Input id="p-o" defaultValue={user.org} />
            </Field>
            <Field label="Country" htmlFor="p-c">
              <Select id="p-c" defaultValue="Ethiopia" options={["Ethiopia", "China", "India", "Türkiye", "United Arab Emirates", "Germany", "Other"]} />
            </Field>
            <Field label="Email" htmlFor="p-e" hint="Contact the office to change your sign-in email">
              <Input id="p-e" defaultValue={user.email} disabled />
            </Field>
            <Field label="Telephone" htmlFor="p-p">
              <Input id="p-p" defaultValue={user.phone} />
            </Field>
            <Field label="Postal address" htmlFor="p-a" className="sm:col-span-2">
              <Textarea id="p-a" rows={2} defaultValue="" />
            </Field>
            {extra}
            <div className="sm:col-span-2">
              <Btn type="submit" variant="ink">
                Save changes
              </Btn>
            </div>
          </form>
        </Panel>
        <div className="space-y-6">
          <Panel title="Security">
            <div className="space-y-5 text-[14px]">
              <div className="flex items-center justify-between gap-4">
                <span>
                  <span className="block font-medium">Two-step verification</span>
                  <span className="text-muted">Authenticator app codes at sign-in</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={mfa}
                  onClick={() => {
                    setMfa(!mfa);
                    toast.success(mfa ? "Two-step verification disabled" : "Two-step verification enabled");
                  }}
                  className={cn("relative h-6 w-11 shrink-0 border transition-colors", mfa ? "border-primary bg-primary" : "border-rule-strong bg-paper")}
                >
                  <span className={cn("absolute top-0.5 size-[18px] bg-white transition-all", mfa ? "left-[22px]" : "left-0.5 border border-rule-strong")} />
                </button>
              </div>
              <div className="border-t border-rule pt-5">
                <Link href="/reset-password" className="font-medium text-primary hover:underline">
                  Change password →
                </Link>
              </div>
              <div className="border-t border-rule pt-5 text-muted">
                <p>Role: {roleLabels[user.role]}</p>
                <p>Last sign-in: {fmtDateTime(user.lastLogin)}</p>
              </div>
            </div>
          </Panel>
          <Panel title="Notification preferences">
            <div className="space-y-3 text-[14px]">
              {["Email me on status changes", "Email me on new messages", "Weekly summary"].map((l, i) => (
                <label key={l} className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked={i < 2} className="accent-[var(--gg-primary)]" /> {l}
                </label>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
