"use client";

import { Link } from "@/i18n/navigation";
import { useSession } from "@/components/portal/session";
import { BtnLink, fmtDate, Kpi, KpiGrid, PageHeader, Panel, Skeleton, Status } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";
import { adminNotices, internalAnnouncements, leaveBalances } from "@/mocks/data/portal";

export default function EmployeeOverview() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const myLeave = db.cases.filter((c) => c.kind === "leave" && c.ownerId === user.id);
  const used = leaveBalances.annual.used + myLeave.filter((c) => c.status === "approved").length;
  return (
    <div>
      <PageHeader title={`Good morning, ${user.name.split(" ")[0]}`} description={`${user.title} · ${user.department}`} actions={<BtnLink href="/portal/employee/leave">Request leave</BtnLink>} />
      <KpiGrid>
        <Kpi label="Annual leave left" value={`${leaveBalances.annual.total - used} d`} sub={`of ${leaveBalances.annual.total} days`} />
        <Kpi label="Pending leave" value={myLeave.filter((c) => c.status === "pending").length} href="/portal/employee/leave" />
        <Kpi label="Announcements" value={internalAnnouncements.length} href="/portal/employee/announcements" />
        <Kpi label="Admin notices" value={adminNotices.length} href="/portal/employee/notices" />
      </KpiGrid>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title="Internal announcements" actions={<Link href="/portal/employee/announcements" className="text-[13px] text-primary hover:underline">All →</Link>}>
          <ul className="divide-y divide-rule">
            {internalAnnouncements.slice(0, 3).map((a) => (
              <li key={a.id} className="py-4">
                <p className="text-[12px] text-muted">{fmtDate(a.at)} · {a.category}{a.pinned && <span className="ml-2 font-semibold uppercase tracking-[0.08em] text-leaf">Pinned</span>}</p>
                <p className="mt-1 font-serif text-[18px] font-semibold">{a.title}</p>
                <p className="mt-1 text-[14px] text-ink-soft">{a.body}</p>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="space-y-6">
          <Panel title="My leave requests">
            <ul className="divide-y divide-rule">
              {myLeave.map((c) => (
                <li key={c.ref} className="flex items-center justify-between gap-3 py-3">
                  <Link href={`/portal/employee/leave/${c.ref}`} className="text-[14px] hover:text-primary">{c.title}</Link>
                  <Status s={c.status} />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Administrative notices">
            <ul className="divide-y divide-rule">
              {adminNotices.map((n) => (
                <li key={n.id} className="py-3">
                  <p className="text-[12px] text-muted tabular">{n.ref} · {fmtDate(n.at)}</p>
                  <p className="text-[14px] font-medium">{n.title}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
