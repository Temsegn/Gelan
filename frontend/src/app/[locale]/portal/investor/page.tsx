"use client";

import { Link } from "@/i18n/navigation";
import { CaseMiniList } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { BtnLink, fmtAgo, Kpi, KpiGrid, PageHeader, Panel, Skeleton, Status, Timeline } from "@/components/portal/ui";
import { caseKinds, isClosed } from "@/lib/cases";
import { caseHref, useDB } from "@/lib/db/store";

export default function InvestorOverview() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const mine = db.cases.filter((c) => c.ownerId === user.id);
  const apps = mine.filter((c) => c.kind === "investment-application");
  const inqs = mine.filter((c) => c.kind === "investment-inquiry");
  const action = mine.filter((c) => c.status === "documents-requested");
  const drafts = apps.filter((c) => c.status === "draft");
  const lead = apps.find((c) => c.status !== "draft" && !isClosed(c)) ?? apps[0];
  const notes = db.notifications.filter((n) => n.userId === user.id).slice(0, 5);

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description={`${user.org} · Investor Portal`}
        actions={
          <>
            <BtnLink href="/portal/investor/inquiries/new" variant="outline">New inquiry</BtnLink>
            <BtnLink href="/portal/investor/applications/new">Start application</BtnLink>
          </>
        }
      />

      {action.map((c) => (
        <Link key={c.ref} href={caseHref(c, "owner")} className="mb-6 flex items-center justify-between gap-4 border-l-2 border-danger bg-white px-5 py-4 shadow-[inset_0_0_0_1px_var(--gg-rule)] hover:bg-paper">
          <span>
            <span className="block text-[14px] font-semibold">Action required — {c.ref}</span>
            <span className="text-[14px] text-muted">{c.history.at(-1)?.note ?? "Additional documents requested."}</span>
          </span>
          <span aria-hidden>→</span>
        </Link>
      ))}

      <KpiGrid>
        <Kpi label="Inquiries" value={inqs.length} sub={`${inqs.filter((c) => !isClosed(c)).length} open`} href="/portal/investor/inquiries" />
        <Kpi label="Applications" value={apps.filter((a) => a.status !== "draft").length} sub={`${drafts.length} draft`} href="/portal/investor/applications" />
        <Kpi label="Action required" value={action.length} tone={action.length ? "danger" : undefined} href="/portal/investor/applications" />
        <Kpi label="Unread notifications" value={db.notifications.filter((n) => n.userId === user.id && !n.read).length} href="/portal/investor/notifications" />
      </KpiGrid>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {lead && (
            <Panel title="Application progress" actions={<Link href={caseHref(lead, "owner")} className="text-[13px] text-primary hover:underline">Open →</Link>}>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="font-serif text-[20px] font-semibold">{lead.title}</p>
                  <p className="text-[13px] text-muted tabular">{lead.ref}</p>
                </div>
                <Status s={lead.status} />
              </div>
              <Timeline history={lead.history} statuses={caseKinds["investment-application"].statuses} />
            </Panel>
          )}
          <Panel title="Recent activity">
            <CaseMiniList cases={[...mine].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6)} viewer="owner" />
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Notifications" actions={<Link href="/portal/investor/notifications" className="text-[13px] text-primary hover:underline">All</Link>}>
            <ul className="divide-y divide-rule">
              {notes.map((n) => (
                <li key={n.id} className="py-3">
                  <Link href={n.href} className="block hover:text-primary">
                    <span className="block text-[14px] font-medium">{n.title}</span>
                    <span className="block text-[13px] text-muted">{n.body}</span>
                    <span className="text-[11px] text-subtle">{fmtAgo(n.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Your investment office contact">
            <p className="text-[15px] font-medium">Meron Haile</p>
            <p className="text-[13px] text-muted">Senior Investment Officer</p>
            <p className="mt-3 text-[14px]">meron.h@gelangura.example</p>
            <p className="text-[14px] tabular">+251 11 000 0114</p>
          </Panel>
          <Panel title="Useful links">
            <ul className="space-y-2 text-[14px]">
              {[["Available factory sheds", "/investment/sheds"], ["Investment procedures", "/investment/procedures"], ["Investment incentives", "/investment/incentives"], ["Request a service", "/portal/investor/requests/new"]].map(([l, h]) => (
                <li key={h}><Link href={h} className="text-primary hover:underline">{l} →</Link></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
