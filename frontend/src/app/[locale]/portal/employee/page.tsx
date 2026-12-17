"use client";

import { ArrowRight, CalendarPlus, FileText, MessageSquare, Pin, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useSession } from "@/components/portal/session";
import { fmtDate, Skeleton, Status } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";
import { adminNotices, internalAnnouncements, internalDocuments, leaveBalances, TODAY } from "@/mocks/data/portal";

/** Employee self-service home — a personal page, deliberately unlike the management dashboard. */
export default function EmployeeOverview() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const myLeave = db.cases.filter((c) => c.kind === "leave" && c.ownerId === user.id);
  const approvedExtra = myLeave.filter((c) => c.status === "approved").length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const balances = [
    { label: "Annual leave", total: leaveBalances.annual.total, used: leaveBalances.annual.used + approvedExtra },
    { label: "Sick leave", total: leaveBalances.sick.total, used: leaveBalances.sick.used },
    { label: "Compassionate", total: leaveBalances.compassionate.total, used: leaveBalances.compassionate.used },
  ];
  const actions = [
    { label: "Request leave", href: "/portal/employee/leave", icon: CalendarPlus },
    { label: "Staff directory", href: "/portal/employee/directory", icon: Users },
    { label: "HR documents", href: "/portal/employee/documents", icon: FileText },
    { label: "Staff messages", href: "/portal/employee/messages", icon: MessageSquare },
  ];

  return (
    <div>
      <section className="rounded-xl bg-primary px-6 py-7 text-white md:px-8">
        <p className="text-[13px] text-white/70">{new Date(TODAY).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.02em] !text-white">
          {greet}, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-[14px] text-white/80">
          {user.title} · {user.department}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className="group flex items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-3 text-[13.5px] font-medium transition-colors hover:bg-white/20">
              <a.icon className="size-4 shrink-0" strokeWidth={1.75} />
              <span className="flex-1">{a.label}</span>
              <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[16px] font-semibold">Announcements</h2>
              <Link href="/portal/employee/announcements" className="text-[13px] font-medium text-primary hover:underline">
                All announcements
              </Link>
            </div>
            <ul className="space-y-3">
              {internalAnnouncements.slice(0, 3).map((a) => (
                <li key={a.id} className="rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] px-5 py-4">
                  <p className="flex items-center gap-2 text-[12px] text-muted">
                    {a.pinned && (
                      <span className="inline-flex items-center gap-1 font-medium text-primary">
                        <Pin className="size-3" /> Pinned ·
                      </span>
                    )}
                    {a.category} · {fmtDate(a.at)} · {a.author}
                  </p>
                  <p className="mt-1 text-[15px] font-semibold">{a.title}</p>
                  <p className="mt-1 text-[13.5px] text-ink-soft">{a.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-[16px] font-semibold">HR documents</h2>
            <ul className="divide-y divide-rule rounded-xl border border-rule bg-white shadow-[var(--shadow-card)]">
              {internalDocuments.slice(0, 4).map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-5 py-2.5 text-[13.5px]">
                  <FileText className="size-4 text-subtle" strokeWidth={1.75} />
                  <span className="flex-1">{d.title}</span>
                  <span className="text-[12px] text-muted">
                    {d.type} · {Math.round(d.sizeKb / 100) / 10} MB
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] p-5">
            <h2 className="text-[14px] font-semibold">My leave balance</h2>
            <ul className="mt-4 space-y-4">
              {balances.map((b) => (
                <li key={b.label}>
                  <p className="flex items-baseline justify-between text-[13px]">
                    <span>{b.label}</span>
                    <span>
                      <span className="num text-[18px] font-semibold">{b.total - b.used}</span> <span className="text-muted">of {b.total} days left</span>
                    </span>
                  </p>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-paper">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${((b.total - b.used) / b.total) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-rule bg-white shadow-[var(--shadow-card)]">
            <h2 className="border-b border-rule px-5 py-3 text-[14px] font-semibold">My leave requests</h2>
            {myLeave.length ? (
              <ul className="divide-y divide-rule">
                {myLeave.map((c) => (
                  <li key={c.ref}>
                    <Link href={`/portal/employee/leave/${c.ref}`} className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-[#f7f9f8]">
                      <span className="min-w-0">
                        <span className="block truncate text-[13.5px]">{c.title}</span>
                        <span className="num text-[12px] text-muted">{c.ref}</span>
                      </span>
                      <Status s={c.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-[13px] text-muted">You have no leave requests.</p>
            )}
          </section>

          <section className="rounded-xl border border-rule bg-white shadow-[var(--shadow-card)]">
            <h2 className="border-b border-rule px-5 py-3 text-[14px] font-semibold">Administrative notices</h2>
            <ul className="divide-y divide-rule">
              {adminNotices.map((n) => (
                <li key={n.id} className="px-5 py-2.5">
                  <p className="num text-[12px] text-muted">
                    {n.ref} · {fmtDate(n.at)}
                  </p>
                  <p className="text-[13.5px]">{n.title}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
