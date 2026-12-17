"use client";

import { ChartPanel, HBar, SERIES, StackedBars } from "@/components/portal/charts";
import { Kpi, KpiGrid, PageHeader, Skeleton } from "@/components/portal/ui";
import { demoUsers } from "@/lib/auth/roles";
import { helpdeskKinds, isClosed, slaState } from "@/lib/cases";
import { caseVisible } from "@/lib/auth/access";
import { useSession } from "@/components/portal/session";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const rows = db.cases.filter((c) => helpdeskKinds.includes(c.kind) && caseVisible(db, user.role, c));
  const closed = rows.filter(isClosed);
  const hours = closed.map((c) => (new Date(c.updatedAt).getTime() - new Date(c.createdAt).getTime()) / 3600000);
  const avg = hours.length ? Math.round(hours.reduce((s, h) => s + h, 0) / hours.length) : 0;
  const met = closed.filter((c) => slaState(c) === "met").length;
  const cats = Array.from(new Set(rows.map((r) => r.category ?? "Other")));
  const byCat = cats.map((k) => ({ name: k, value: rows.filter((r) => (r.category ?? "Other") === k).length }));
  const byPriority = ["low", "normal", "high", "urgent"].map((p) => ({ name: p[0].toUpperCase() + p.slice(1), open: rows.filter((r) => r.priority === p && !isClosed(r)).length, resolved: rows.filter((r) => r.priority === p && isClosed(r)).length }));
  const officers = demoUsers.filter((u) => rows.some((r) => r.assigneeId === u.id)).map((u) => ({ name: u.name, value: rows.filter((r) => r.assigneeId === u.id && isClosed(r)).length }));
  return (
    <div>
      <PageHeader back={{ href: "/admin/helpdesk", label: "Helpdesk" }} title="Service performance report" description="Volumes, resolution and SLA compliance for helpdesk tickets and complaints." />
      <KpiGrid>
        <Kpi label="Tickets received" value={rows.length} />
        <Kpi label="Resolved" value={closed.length} tone="success" />
        <Kpi label="Avg. resolution time" value={`${avg} h`} />
        <Kpi label="SLA compliance" value={`${closed.length ? Math.round((met / closed.length) * 100) : 0}%`} />
      </KpiGrid>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Tickets by category" table={{ columns: ["Category", "Tickets"], rows: byCat.map((c) => [c.name, c.value]) }}>
          <HBar data={byCat} />
        </ChartPanel>
        <ChartPanel title="Open vs resolved by priority" table={{ columns: ["Priority", "Open", "Resolved"], rows: byPriority.map((p) => [p.name, p.open, p.resolved]) }}>
          <StackedBars data={byPriority} keys={[{ key: "resolved", label: "Resolved", color: SERIES[0] }, { key: "open", label: "Open", color: SERIES[1] }]} />
        </ChartPanel>
        <ChartPanel title="Resolved by officer" table={{ columns: ["Officer", "Resolved"], rows: officers.map((o) => [o.name, o.value]) }}>
          <HBar data={officers} color={SERIES[2]} />
        </ChartPanel>
      </div>
    </div>
  );
}
