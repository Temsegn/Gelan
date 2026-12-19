"use client";

import { Building2, CalendarClock, CircleAlert, Clock3, Factory, FileCheck2, FileStack, FileText, Gauge, Headset, Inbox, KeyRound, MessageSquareText, Receipt, ShieldCheck, UserCheck, Users, Wallet, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { ChartPanel, Donut, HBar, MultiLine, NotIntegrated, SERIES, TrendLine } from "@/components/portal/charts";
import { Segmented } from "@/components/app/kit";
import { useSession } from "@/components/portal/session";
import { Btn, DataTable, fmtDate, fmtETB, Panel, Skeleton, Status } from "@/components/portal/ui";
import { allAccounts, canWith } from "@/lib/auth/access";
import { roleLabels, type Role } from "@/lib/auth/roles";
import { billingRows, isOverdue } from "@/lib/billing";
import { isClosed, slaState, statusLabel, type CaseRecord } from "@/lib/cases";
import { saveContent } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import { employees, TODAY, websiteTraffic } from "@/mocks/data/portal";
import { tenants } from "@/mocks/data/content";
import { sheds } from "@/mocks/data/sheds";
import { ActivityFeed, AssignedToMe, AttentionList, DashHeader, EmploymentTable, Figures, InfraTable, KpiBand, MiniBar, OccupancyUnits, PanelLink, Pipeline, QueueList, STATE, type Attention, type Metric } from "./widgets";
import { DEPARTMENTS, PERIODS, useDashboard, type Dash, type PeriodId } from "./use-dashboard";

const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ───────────── shared ───────────── */

function SectionLabel({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="col-span-full -mb-1 mt-4 flex items-center gap-3 text-[13px] font-semibold text-ink-soft">
      {children}
      <span aria-hidden className="h-px flex-1 bg-rule" />
    </h2>
  );
}

function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast.success("Indicators exported", { description: `${name}.csv` });
}

const open = (rows: CaseRecord[]) => rows.filter((c) => !isClosed(c));
const periodLabel = (p: PeriodId) => PERIODS.find((x) => x.id === p)!.label;

function useFilters(role: Role) {
  const [period, setPeriod] = useState<PeriodId>("90");
  const [dept, setDept] = useState(DEPARTMENTS[0]);
  const d = useDashboard(role, period, dept);
  return { period, setPeriod, dept, setDept, d };
}

/* Investment KPI set used by the institutional dashboards. */
function institutionalMetrics(d: Dash): Metric[] {
  const awaiting = open(d.inquiries).length;
  const inProcess = open(d.apps).length;
  const tenantOpen = open(d.tenantReqs).length;
  return [
    {
      label: "Investment inquiries",
      icon: MessageSquareText,
      value: d.inquiries.length,
      context: (
        <>
          <span className={cn("num font-medium", awaiting && "text-warning")}>{awaiting}</span> awaiting response
        </>
      ),
      href: "/admin/investment?kind=investment-inquiry",
      delta: { now: d.inquiries.length, prev: d.prevCount("investment-inquiry") },
      spark: d.trend.map((t) => t.inquiries),
    },
    { label: "Registered investors", icon: Users, value: d.investors, context: "With an inquiry or application on file" },
    {
      label: "Investment applications",
      icon: FileStack,
      value: d.apps.length,
      context: (
        <>
          <span className="num font-medium text-ink">{inProcess}</span> in process
        </>
      ),
      spark: d.trend.map((t) => t.applications),
      visual: <MiniBar label="Applications by stage" parts={d.appStatus.map((s, i) => ({ label: s.name, value: s.value, color: [STATE.info, STATE.warn, STATE.bad, STATE.warn, STATE.good, STATE.good, STATE.idle][i] }))} />,
      href: "/admin/investment?kind=investment-application",
      delta: { now: d.apps.length, prev: d.prevCount("investment-application") },
    },
    {
      label: "Factory shed occupancy",
      icon: Factory,
      value: `${d.occupancy.pct}%`,
      visual: (
        <MiniBar
          label={`${d.occupancy.occupied} occupied, ${d.occupancy.reserved} reserved, ${d.occupancy.available} available`}
          parts={[
            { label: "Occupied", value: d.occupancy.occupied, color: "#176b52" },
            { label: "Reserved", value: d.occupancy.reserved, color: "#d39b2a" },
            { label: "Available", value: d.occupancy.available, color: "#cfe3d8" },
          ]}
        />
      ),
      context: (
        <>
          <span className="num">{d.occupancy.occupied}</span> of <span className="num">{d.occupancy.operational}</span> operational occupied · <span className="num">{d.occupancy.available}</span> available
        </>
      ),
      href: "/admin/sheds",
    },
    { label: "Registered resident companies", icon: Building2, value: tenants.length, context: `${d.sectorDist.length} industrial sectors`, href: "/admin/tenants" },
    {
      label: "Open service requests",
      icon: Wrench,
      value: tenantOpen,
      context: (
        <>
          <span className="num">{d.tenantReqs.length}</span> received during the period
        </>
      ),
      href: "/admin/tenant-services",
      tone: tenantOpen > 10 ? "warn" : undefined,
    },
  ];
}

function attentionFor(d: Dash, role: Role): Attention[] {
  const can = (m: Parameters<typeof canWith>[2], a?: Parameters<typeof canWith>[3]) => canWith(d.db, role, m, a);
  const out: Attention[] = [];
  if (can("infrastructure"))
    d.infra.issues.forEach((u) =>
      out.push({ tone: u.status === "outage" ? "bad" : "warn", text: <><span className="font-medium">{u.system}</span> — {statusLabel(u.status).toLowerCase()}{u.note && `: ${u.note}`}</>, href: "/admin/infrastructure", action: "Details" }),
    );
  const breached = open(d.visible).filter((c) => slaState(c) === "breached");
  if (breached.length) out.push({ tone: "bad", text: <><span className="num font-medium">{breached.length}</span> open {breached.length === 1 ? "case has" : "cases have"} breached the service level</>, href: breached.some((c) => c.kind === "ticket" || c.kind === "complaint") ? "/admin/helpdesk" : "/admin/tenant-services", action: "Open queue" });
  const docs = open(d.visible).filter((c) => c.status === "documents-requested").length;
  if (docs && can("investment")) out.push({ tone: "warn", text: <><span className="num font-medium">{docs}</span> {docs === 1 ? "application is" : "applications are"} waiting on investor documents</>, href: "/admin/investment?kind=investment-application" });
  if (can("marketplace", "approve") && d.market.pending) out.push({ tone: "info", text: <><span className="num font-medium">{d.market.pending}</span> products awaiting approval</>, href: "/admin/marketplace", action: "Approve" });
  if (can("cms", "approve") && d.cms.review.length) out.push({ tone: "info", text: <><span className="num font-medium">{d.cms.review.length}</span> content items awaiting publication approval</>, href: "/admin/cms", action: "Review" });
  if (can("tenant-services", "approve") && d.profileQ.length) out.push({ tone: "info", text: <><span className="num font-medium">{d.profileQ.length}</span> resident company profile changes awaiting approval</>, href: "/admin/tenant-services?kind=profile-update" });
  return out;
}

function exportIndicators(d: Dash, period: PeriodId, dept: string, role: Role) {
  downloadCsv(`dashboard-${role}-${period}d`, [
    ["Indicator", "Value"],
    ["Reporting period", periodLabel(period)],
    ["Department", dept],
    ["Investment inquiries", d.inquiries.length],
    ["Inquiries awaiting response", open(d.inquiries).length],
    ["Registered investors", d.investors],
    ["Investment applications", d.apps.length],
    ["Applications in process", open(d.apps).length],
    ...d.appStatus.map((s) => [`Applications — ${s.name}`, s.value] as (string | number)[]),
    ["Operational sheds", d.occupancy.operational],
    ["Sheds occupied", d.occupancy.occupied],
    ["Sheds reserved", d.occupancy.reserved],
    ["Sheds available", d.occupancy.available],
    ["Occupancy rate %", d.occupancy.pct],
    ["Registered resident companies", tenants.length],
    ["Service requests received", d.tenantReqs.length],
    ["Service requests open", open(d.tenantReqs).length],
    ["Complaints", d.complaints.length],
    ["Published products", d.market.published],
    ["Products awaiting approval", d.market.pending],
    ["Buyer inquiries", d.market.inquiries],
    ["Connection requests", d.market.connections],
    ["Total employment (resident companies)", d.employmentTotal],
  ]);
}

/* ───────────── analytics blocks (A–L) ───────────── */

const TrendBlock = ({ d, period, className }: { d: Dash; period: PeriodId; className?: string }) => (
  <ChartPanel className={className} title="Inquiries and applications received" sub={`${periodLabel(period)} · ${period === "7" ? "daily" : period === "30" ? "weekly" : period === "90" ? "fortnightly" : "monthly"}`} table={{ columns: ["Period ending", "Inquiries", "Applications"], rows: d.trend.map((t) => [t.name, t.inquiries, t.applications]) }}>
    <MultiLine data={d.trend} series={[{ key: "inquiries", label: "Inquiries", color: SERIES[0] }, { key: "applications", label: "Applications", color: SERIES[2] }]} height={290} />
  </ChartPanel>
);

const AppStatusBlock = ({ d, className }: { d: Dash; className?: string }) => (
  <ChartPanel className={className} title="Application processing status" sub={`${d.apps.length} applications`} table={{ columns: ["Status", "Applications"], rows: d.appStatus.map((a) => [a.name, a.value]) }} actions={<PanelLink href="/admin/investment?kind=investment-application">Open</PanelLink>}>
    <HBar data={d.appStatus} color={SERIES[2]} />
  </ChartPanel>
);

const OccupancyBlock = ({ d, className }: { d: Dash; className?: string }) => (
  <Panel className={className} title="Factory shed occupancy" sub="North and South zones" actions={<PanelLink href="/admin/sheds">Register</PanelLink>}>
    <OccupancyUnits occ={d.occupancy} />
  </Panel>
);

const SectorBlock = ({ d, className }: { d: Dash; className?: string }) => (
  <Panel className={className} title="Industrial sector distribution" sub={`${tenants.length} registered resident companies`}>
    <Donut data={d.sectorDist} centerValue={tenants.length} centerLabel="resident companies" />
  </Panel>
);

const RequestsBlock = ({ d, className }: { d: Dash; className?: string }) => (
  <ChartPanel className={className} title="Resident company service requests" sub={`By type · ${d.tenantReqs.length} total`} table={{ columns: ["Type", "Requests"], rows: d.reqByType.map((x) => [x.name, x.value]) }}>
    <HBar data={d.reqByType} color={SERIES[0]} />
  </ChartPanel>
);

const ComplaintBlock = ({ d, className }: { d: Dash; className?: string }) => (
  <Panel className={className} title="Complaint resolution status" sub={`${d.complaints.length} complaints`}>
    <Pipeline stages={d.complaintStatus} total={d.complaints.length} />
  </Panel>
);

const InfraBlock = ({ d, className, compact }: { d: Dash; className?: string; compact?: boolean }) => (
  <Panel
    className={className}
    title="Infrastructure service status"
    sub={
      <>
        {d.infra.issues.filter((i) => i.status === "outage").length > 0 && <span className="font-medium text-danger">{d.infra.issues.filter((i) => i.status === "outage").length} outage · </span>}
        {d.infra.issues.filter((i) => i.status === "degraded").length > 0 && <span className="font-medium text-warning">{d.infra.issues.filter((i) => i.status === "degraded").length} degraded · </span>}
        {d.infra.operational} operational
      </>
    }
    actions={<PanelLink href="/admin/infrastructure">Details</PanelLink>}
    bodyClass="p-0"
  >
    <InfraTable items={d.infra.items} compact={compact} />
  </Panel>
);

function UtilitiesBlock({ className }: { className?: string }) {
  const [u, setU] = useState<"power" | "water">("power");
  return (
    <Panel
      className={className}
      title="Utility consumption"
      sub={u === "power" ? "MWh per month · Park total" : "Thousand m³ per month · Park total"}
      actions={<Segmented size="sm" label="Utility" value={u} onChange={setU} options={[{ id: "power", label: "Electricity" }, { id: "water", label: "Water" }]} />}
    >
      {u === "power" ? <NotIntegrated months={MONTHS} unit="metered electricity" source="the utility metering system" /> : <NotIntegrated months={MONTHS} unit="metered water" source="the water metering system" />}
    </Panel>
  );
}

const MarketBlock = ({ d, className }: { d: Dash; className?: string }) => (
  <Panel className={className} title="Product and marketplace activity" sub="All time">
    <Figures
      items={[
        { label: "Published products", value: d.market.published },
        { label: "Awaiting approval", value: d.market.pending, tone: "warn", href: "/admin/marketplace" },
        { label: "Buyer inquiries", value: d.market.inquiries, href: "/admin/marketplace/inquiries" },
        { label: "Connection requests", value: d.market.connections, href: "/admin/marketplace/inquiries" },
      ]}
    />
    <Link href="/admin/marketplace" className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-md border border-rule-strong px-2.5 text-[13px] font-medium hover:bg-paper">
      <FileCheck2 className="size-3.5" /> Approvals
    </Link>
  </Panel>
);

const VisitorsBlock = ({ className }: { className?: string }) => (
  <ChartPanel className={className} title="Website visitors" sub="Monthly unique visitors · Jul–Dec" table={{ columns: ["Month", "Unique visitors", "Page views"], rows: websiteTraffic.map((w) => [w.month, w.visitors, w.pageviews]) }}>
    <TrendLine data={websiteTraffic.map((w) => ({ name: w.month, visitors: w.visitors }))} dataKey="visitors" label="Unique visitors" color={SERIES[2]} height={176} />
  </ChartPanel>
);

const EmploymentBlock = ({ d, role, className }: { d: Dash; role: Role; className?: string }) => (
  <section className={cn("min-w-0", className)}>
    <div className="mb-2 flex items-baseline justify-between">
      <h3 className="text-[13.5px] font-semibold">Employment by resident company</h3>
      <p className="text-[12px] text-muted">
        Total <span className="num font-medium text-ink">{d.employmentTotal.toLocaleString()}</span>
      </p>
    </div>
    <EmploymentTable rows={d.employment} total={d.employmentTotal} canExport={canWith(d.db, role, "dashboard", "export") || canWith(d.db, role, "reports", "export")} />
  </section>
);

/* ───────────── System Administrator ───────────── */

export function SystemAdminDashboard() {
  const user = useSession();
  const { period, setPeriod, dept, setDept, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={10} />;
  const accounts = allAccounts(d.db);
  const staff = accounts.filter((a) => !["investor", "tenant", "supplier"].includes(a.role));
  const mfa = staff.filter((a) => a.mfa).length;
  const today = TODAY.slice(0, 10);
  const signedToday = accounts.filter((a) => a.lastLogin?.startsWith(today)).length;
  const suspended = accounts.filter((a) => !a.active).length;
  const lastBackup = d.db.audit.find((a) => a.action === "backup.complete");
  const mine = open(d.db.cases.filter((c) => c.assigneeId === user.id));

  return (
    <div className="print:text-[12px]">
      <DashHeader greeting={user.name.split(" ")[0]}
        title="Management Dashboard"
        subtitle={`${roleLabels[user.role]} · Indicators shown according to your role.`}
        period={period}
        onPeriod={setPeriod}
        dept={dept}
        onDept={setDept}
        onExport={() => exportIndicators(d, period, dept, user.role)}
        canExport
      />
      <KpiBand items={institutionalMetrics(d)} />

      <div className="mt-4 grid gap-4 md:mt-5 md:gap-5 xl:grid-cols-12">
        <TrendBlock d={d} period={period} className="xl:col-span-8" />
        <AttentionList items={attentionFor(d, user.role)} className="max-h-[400px] xl:col-span-4" />

        <SectionLabel>Investment and industrial development</SectionLabel>
        <AppStatusBlock d={d} className="xl:col-span-5" />
        <OccupancyBlock d={d} className="xl:col-span-7" />
        <SectorBlock d={d} className="xl:col-span-5" />
        <RequestsBlock d={d} className="xl:col-span-7" />

        <SectionLabel>Operations</SectionLabel>
        <ComplaintBlock d={d} className="xl:col-span-12" />
        <InfraBlock d={d} compact className="xl:col-span-7" />
        <UtilitiesBlock className="xl:col-span-5" />

        <SectionLabel>Marketplace, website and employment</SectionLabel>
        <MarketBlock d={d} className="xl:col-span-5" />
        <VisitorsBlock className="xl:col-span-7" />
        <EmploymentBlock d={d} role={user.role} className="xl:col-span-12" />

        <SectionLabel>System administration</SectionLabel>
        <Panel className="xl:col-span-4" title="Users and access" actions={<PanelLink href="/admin/users">Users</PanelLink>}>
          <Figures
            items={[
              { label: "Staff accounts", value: staff.length, href: "/admin/users" },
              { label: "Signed in today", value: signedToday },
              { label: "MFA coverage (staff)", value: `${Math.round((mfa / staff.length) * 100)}%` },
              { label: "Suspended", value: suspended, tone: "warn" },
            ]}
          />
          <p className="mt-3 text-[12.5px] text-muted">
            Last backup: {lastBackup ? <span className="text-ink">{fmtDate(lastBackup.at)} — {lastBackup.detail}</span> : "no record"}
          </p>
        </Panel>
        <Panel className="xl:col-span-4" title="Content approval" actions={<PanelLink href="/admin/cms">Content</PanelLink>}>
          <Figures
            items={[
              { label: "Drafts", value: d.cms.draft },
              { label: "Awaiting approval", value: d.cms.review.length, tone: "warn", href: "/admin/cms" },
              { label: "Approved, unpublished", value: d.cms.approved },
              { label: "Published", value: d.cms.published },
            ]}
          />
        </Panel>
        <Panel className="xl:col-span-4" title="Recent activity" actions={<PanelLink href="/admin/audit">Audit log</PanelLink>} bodyClass="p-0">
          <ActivityFeed entries={d.db.audit.slice(0, 5)} />
        </Panel>

        <div className="xl:col-span-12">
          <AssignedToMe cases={mine} />
        </div>
      </div>
    </div>
  );
}

/* ───────────── Senior management ───────────── */

export function ExecutiveDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={10} />;
  const decisions = d.visible.filter((c) => c.kind === "investment-application" && ["evaluation", "approved"].includes(c.status));
  const metrics = institutionalMetrics(d).filter((m) => m.label !== "Registered investors");
  metrics.splice(4, 0, { label: "Jobs created by resident companies", icon: UserCheck, value: d.employmentTotal.toLocaleString(), context: `Across ${tenants.length} resident companies` });
  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Management Dashboard" subtitle={`${roleLabels[user.role]} · Executive overview of the park.`} period={period} onPeriod={setPeriod} onExport={() => exportIndicators(d, period, "All departments", user.role)} canExport={canWith(d.db, user.role, "dashboard", "export")} />
      <KpiBand items={metrics} lead />

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <SectionLabel>Investment performance</SectionLabel>
        <TrendBlock d={d} period={period} className="xl:col-span-8" />
        <Panel className="xl:col-span-4" title="Pending strategic decisions" sub="Applications at evaluation or approved, awaiting allocation" bodyClass="p-0">
          <QueueList cases={decisions} empty="No decisions pending." limit={5} moreHref="/admin/investment?kind=investment-application" />
        </Panel>

        <SectionLabel>Industrial development</SectionLabel>
        <OccupancyBlock d={d} className="xl:col-span-7" />
        <SectorBlock d={d} className="xl:col-span-5" />

        <SectionLabel>Operations and reliability</SectionLabel>
        <Panel className="xl:col-span-5" title="Infrastructure reliability" sub={`${d.infra.operational} of ${d.infra.items.length} services operational`} actions={<PanelLink href="/admin/infrastructure">Details</PanelLink>}>
          <MiniBar
            label="Service status"
            parts={[
              { label: "Operational", value: d.infra.operational, color: STATE.good },
              { label: "Degraded", value: d.infra.issues.filter((i) => i.status === "degraded").length, color: STATE.warn },
              { label: "Outage", value: d.infra.issues.filter((i) => i.status === "outage").length, color: STATE.bad },
            ]}
          />
          <ul className="mt-4 space-y-2">
            {d.infra.issues.map((i) => (
              <li key={i.system} className="flex items-start gap-2 text-[13px]">
                <CircleAlert className={cn("mt-0.5 size-4 shrink-0", i.status === "outage" ? "text-danger" : "text-warning")} strokeWidth={1.75} />
                <span>
                  <span className="font-medium">{i.system}</span> <span className="text-muted">— {i.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="xl:col-span-7" title="Department performance" sub={`${periodLabel(period)} · cases received, open and SLA compliance`} bodyClass="p-0">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-rule text-left text-[12px] text-muted">
                <th scope="col" className="py-2 pl-5 font-medium">Department</th>
                <th scope="col" className="py-2 text-right font-medium">Received</th>
                <th scope="col" className="py-2 text-right font-medium">Open</th>
                <th scope="col" className="py-2 pr-5 text-right font-medium">SLA met</th>
              </tr>
            </thead>
            <tbody className="num">
              {d.deptRows.filter((r) => r.department !== "Human Resources").map((r) => (
                <tr key={r.department} className="border-b border-rule last:border-0">
                  <td className="py-2 pl-5 font-medium">{r.department}</td>
                  <td className="py-2 text-right">{r.received}</td>
                  <td className="py-2 text-right">{r.open}</td>
                  <td className={cn("py-2 pr-5 text-right", r.slaPct !== null && r.slaPct < 70 && "text-warning")}>{r.slaPct === null ? "—" : `${r.slaPct}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <SectionLabel>Employment</SectionLabel>
        <ChartPanel className="xl:col-span-7" title="Employment by resident company" sub={`${d.employmentTotal.toLocaleString()} jobs`} table={{ columns: ["Company", "Sector", "Employees"], rows: d.employment.map((e) => [e.company, e.sector, e.employees]) }}>
          <HBar data={[...d.employment].sort((a, b) => b.employees - a.employees).map((e) => ({ name: e.company, value: e.employees }))} color={SERIES[0]} />
        </ChartPanel>
        <Panel className="xl:col-span-5" title="Institutional reports" actions={<PanelLink href="/admin/reports">All reports</PanelLink>}>
          <ul className="divide-y divide-rule text-[13.5px]">
            {["Quarterly investment performance", "Shed occupancy and allocation", "Resident company service levels", "Employment and industrial development"].map((r) => (
              <li key={r}>
                <Link href="/admin/reports" className="flex items-center justify-between py-2.5 hover:text-primary">
                  <span className="flex items-center gap-2">
                    <FileText className="size-4 text-subtle" strokeWidth={1.75} /> {r}
                  </span>
                  <span className="text-[12px] text-muted">Generate</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────── Investment officer ───────────── */

const STAGES = ["submitted", "screening", "documents-requested", "evaluation", "approved"] as const;

export function InvestmentDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={10} />;
  const allApps = d.visible.filter((c) => c.kind === "investment-application");
  const allInq = d.visible.filter((c) => c.kind === "investment-inquiry");
  const newInq = allInq.filter((c) => c.status === "submitted");
  const decided = allApps.filter((c) => ["approved", "allocated", "rejected"].includes(c.status));
  const avgDays = decided.length ? Math.round(decided.reduce((s, c) => s + (new Date(c.updatedAt).getTime() - new Date(c.createdAt).getTime()) / 86400000, 0) / decided.length) : null;
  const mine = open(d.visible.filter((c) => c.assigneeId === user.id));

  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Investment Dashboard" subtitle={`${roleLabels[user.role]} · Investment department workload.`} period={period} onPeriod={setPeriod} deptLocked="Investment" onDept={() => undefined} onExport={() => exportIndicators(d, period, "Investment", user.role)} canExport={canWith(d.db, user.role, "investment", "export")} />
      <KpiBand
        items={[
          { label: "New inquiries", icon: Inbox, value: newInq.length, context: `${open(allInq).length} awaiting response`, href: "/admin/investment?kind=investment-inquiry", tone: newInq.length ? "warn" : undefined },
          { label: "Pending applications", icon: FileStack, value: allApps.filter((c) => ["submitted", "screening"].includes(c.status)).length, context: "Submitted or in screening", href: "/admin/investment?kind=investment-application" },
          { label: "Under evaluation", icon: Gauge, value: allApps.filter((c) => c.status === "evaluation").length, href: "/admin/investment?kind=investment-application" },
          { label: "Missing documents", icon: CircleAlert, value: allApps.filter((c) => c.status === "documents-requested").length, context: "Waiting on the investor", tone: "bad" },
          { label: "Approved / allocated", icon: FileCheck2, value: allApps.filter((c) => ["approved", "allocated"].includes(c.status)).length },
          { label: "Avg. time to decision", icon: Clock3, value: avgDays === null ? "—" : `${avgDays} d`, context: `${decided.length} decided applications` },
        ]}
      />

      <Panel className="mt-4" title="Application pipeline" sub="Every open application by stage — select one to work on it" bodyClass="p-0">
        <div className="scroll-thin grid auto-cols-[minmax(200px,1fr)] grid-flow-col overflow-x-auto">
          {STAGES.map((s) => {
            const rows = allApps.filter((c) => c.status === s);
            return (
              <div key={s} className="min-w-0 border-r border-rule last:border-r-0">
                <p className="flex items-center justify-between border-b border-rule bg-[#fafbfa] px-4 py-2 text-[12.5px] font-medium">
                  {statusLabel(s)} <span className="num rounded bg-white px-1.5 text-muted ring-1 ring-rule">{rows.length}</span>
                </p>
                <ul className="min-h-[96px] space-y-1.5 p-2">
                  {rows.map((c) => (
                    <li key={c.ref}>
                      <Link href={`/admin/investment/${c.ref}`} className="block rounded-lg border border-rule bg-white px-3 py-2 hover:border-primary/50 hover:bg-primary-tint/30">
                        <span className="block truncate text-[13px] font-medium">{c.ownerOrg ?? c.ownerName}</span>
                        <span className="num block truncate text-[11.5px] text-muted">{c.ref}</span>
                        <span className="mt-1 block">
                          <span className={cn("text-[11.5px] font-medium", slaState(c) === "breached" ? "text-danger" : slaState(c) === "due-soon" ? "text-warning" : "text-subtle")}>{slaState(c) === "breached" ? "SLA breached" : slaState(c) === "due-soon" ? "Due soon" : "On track"}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                  {rows.length === 0 && <li className="px-2 py-3 text-[12.5px] text-subtle">None</li>}
                </ul>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-6" title="Inquiries awaiting response" sub="Oldest first" actions={<PanelLink href="/admin/investment?kind=investment-inquiry">All inquiries</PanelLink>} bodyClass="p-0">
          <QueueList cases={[...open(allInq)].sort((a, b) => a.createdAt.localeCompare(b.createdAt))} empty="Every inquiry has been answered." />
        </Panel>
        <div className="xl:col-span-6">
          <AssignedToMe cases={mine} />
        </div>
        <TrendBlock d={d} period={period} className="xl:col-span-7" />
        <Panel className="xl:col-span-5" title="Shed availability" sub="For allocation decisions" actions={<PanelLink href="/admin/sheds">Register</PanelLink>}>
          <ul className="divide-y divide-rule text-[13px]">
            {sheds
              .filter((s) => s.status === "available")
              .map((s) => (
                <li key={s.code} className="flex items-center justify-between py-2">
                  <span className="num font-medium">{s.code}</span>
                  <span className="text-muted">{s.zone} Zone</span>
                  <span className="num">{s.areaSqm.toLocaleString()} m²</span>
                  <span className="num text-muted">{s.powerKva} kVA</span>
                </li>
              ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────── Resident company services officer ───────────── */

export function TenantServicesDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={10} />;
  const reqs = d.visible.filter((c) => c.kind !== "profile-update");
  const o = open(reqs);
  const k = (kind: CaseRecord["kind"]) => o.filter((c) => c.kind === kind).length;
  const mine = open(d.visible.filter((c) => c.assigneeId === user.id));
  const awaitingTenant = o.filter((c) => c.status === "awaiting-customer" || c.status === "documents-requested");
  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Resident Company Services Dashboard" subtitle={`${roleLabels[user.role]} · Requests, approvals and resident company relations.`} period={period} onPeriod={setPeriod} deptLocked="Resident Company Services" onDept={() => undefined} />
      <KpiBand
        items={[
          { label: "Open service requests", icon: Wrench, value: o.length, context: `${d.tenantReqs.length} received in period`, href: "/admin/tenant-services" },
          { label: "Pending profile approvals", icon: UserCheck, value: d.profileQ.length, href: "/admin/tenant-services?kind=profile-update", tone: d.profileQ.length ? "warn" : undefined },
          { label: "Utility requests", icon: Gauge, value: k("utility-request"), context: "Open" },
          { label: "Maintenance requests", icon: Wrench, value: k("maintenance-request"), context: "Open" },
          { label: "Complaints", icon: CircleAlert, value: k("complaint"), context: "Open", tone: k("complaint") ? "bad" : undefined },
          { label: "SLA breached", icon: Clock3, value: o.filter((c) => slaState(c) === "breached").length, tone: "bad" },
        ]}
      />
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7" title="Request queue" sub="Open requests, most urgent first" actions={<PanelLink href="/admin/tenant-services">Full queue</PanelLink>} bodyClass="p-0">
          <QueueList cases={[...o].sort((a, b) => ["breached", "due-soon", "ok", "met"].indexOf(slaState(a)) - ["breached", "due-soon", "ok", "met"].indexOf(slaState(b)))} showKind limit={7} moreHref="/admin/tenant-services" />
        </Panel>
        <div className="space-y-4 xl:col-span-5">
          <Panel title="Pending resident company approvals" bodyClass="p-0" actions={<PanelLink href="/admin/tenant-services?kind=profile-update">Approvals</PanelLink>}>
            <QueueList cases={d.profileQ} empty="No profile changes awaiting approval." limit={4} />
          </Panel>
          <Panel title="Waiting on resident companies" sub="Requests paused for a resident company response" bodyClass="p-0">
            <QueueList cases={awaitingTenant} empty="Nothing is waiting on a resident company." limit={4} />
          </Panel>
        </div>
        <RequestsBlock d={d} className="xl:col-span-5" />
        <ComplaintBlock d={d} className="xl:col-span-7" />
        <Panel className="xl:col-span-7" title="Company directory" sub={`${tenants.length} registered resident companies`} actions={<PanelLink href="/admin/tenants">Directory</PanelLink>} bodyClass="p-0">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-rule text-left text-[12px] text-muted">
                <th scope="col" className="py-2 pl-5 font-medium">Company</th>
                <th scope="col" className="py-2 font-medium">Shed</th>
                <th scope="col" className="py-2 pr-5 text-right font-medium">Open requests</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => {
                const n = o.filter((c) => c.ownerOrg === t.name).length;
                return (
                  <tr key={t.slug} className="border-b border-rule last:border-0">
                    <td className="py-2 pl-5 font-medium">{t.name}</td>
                    <td className="num py-2 text-muted">{t.shedCode}</td>
                    <td className={cn("num py-2 pr-5 text-right", n > 0 && "font-medium")}>{n}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
        <div className="xl:col-span-5">
          <AssignedToMe cases={mine} />
        </div>
      </div>
    </div>
  );
}

/* ───────────── Infrastructure officer ───────────── */

const SYSTEMS: { name: string; match: RegExp }[] = [
  { name: "Power", match: /power/i },
  { name: "Water", match: /water supply/i },
  { name: "Wastewater", match: /wastewater/i },
  { name: "Roads", match: /road/i },
  { name: "Telecommunications", match: /fibre|telecom/i },
  { name: "Security", match: /cctv|security/i },
];

export function InfrastructureDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={10} />;
  const work = open(d.visible);
  const mine = work.filter((c) => c.assigneeId === user.id);
  const scheduled = d.infra.items.filter((i) => /scheduled/i.test(i.note));
  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Infrastructure Dashboard" subtitle={`${roleLabels[user.role]} · Utilities, incidents and maintenance.`} period={period} onPeriod={setPeriod} deptLocked="Infrastructure" onDept={() => undefined} />
      <section aria-label="System status" className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-rule bg-rule md:grid-cols-3 xl:grid-cols-6">
        {SYSTEMS.map((s) => {
          const items = d.infra.items.filter((i) => s.match.test(i.system));
          const worst = items.some((i) => i.status === "outage") ? "outage" : items.some((i) => i.status === "degraded") ? "degraded" : "operational";
          return (
            <div key={s.name} className={cn("relative px-4 py-3.5", worst === "outage" ? "bg-[#fdf6f5]" : "bg-white")}>
              {worst !== "operational" && <span aria-hidden className={cn("absolute inset-x-0 top-0 h-[3px]", worst === "outage" ? "bg-danger" : "bg-[#d39b2a]")} />}
              <p className="text-[12.5px] font-medium text-muted">{s.name}</p>
              <p className={cn("mt-1.5 text-[15px] font-semibold", worst === "operational" ? "text-success" : worst === "degraded" ? "text-warning" : "text-danger")}>{statusLabel(worst)}</p>
              <p className="mt-1 text-[12px] text-muted">{items.length ? items.find((i) => i.status !== "operational")?.note || `${items.length} ${items.length === 1 ? "asset" : "assets"} monitored` : "No incidents reported"}</p>
            </div>
          );
        })}
      </section>
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <InfraBlock d={d} className="xl:col-span-8" />
        <Panel className="xl:col-span-4" title="Scheduled maintenance" bodyClass="p-0">
          {scheduled.length ? (
            <ul className="divide-y divide-rule">
              {scheduled.map((s) => (
                <li key={s.system} className="flex items-start gap-3 px-5 py-3 text-[13px]">
                  <CalendarClock className="mt-0.5 size-4 shrink-0 text-info" strokeWidth={1.75} />
                  <span>
                    <span className="block font-medium">{s.system}</span>
                    <span className="text-muted">{s.note}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-5 text-[13px] text-muted">No maintenance scheduled.</p>
          )}
        </Panel>
        <Panel className="xl:col-span-7" title="Outstanding maintenance tasks" sub="Open utility and maintenance requests" actions={<PanelLink href="/admin/tenant-services">Queue</PanelLink>} bodyClass="p-0">
          <QueueList cases={work} showKind limit={7} moreHref="/admin/tenant-services" empty="No outstanding tasks." />
        </Panel>
        <div className="xl:col-span-5">
          <AssignedToMe cases={mine} />
        </div>
        <UtilitiesBlock className="xl:col-span-12" />
      </div>
    </div>
  );
}

/* ───────────── Customer support officer ───────────── */

export function SupportDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={10} />;
  const all = d.visible;
  const o = open(all);
  const mine = o.filter((c) => c.assigneeId === user.id);
  const unassigned = o.filter((c) => !c.assigneeId);
  const awaiting = o.filter((c) => ["open", "received"].includes(c.status));
  const highComplaints = o.filter((c) => c.kind === "complaint" && ["high", "urgent"].includes(c.priority ?? ""));
  const metPct = d.helpdesk.closed ? Math.round((d.helpdesk.slaMet / d.helpdesk.closed) * 100) : null;
  const byCat = Array.from(all.reduce((m, c) => m.set(c.category ?? (c.kind === "complaint" ? "Complaint" : "General"), (m.get(c.category ?? (c.kind === "complaint" ? "Complaint" : "General")) ?? 0) + 1), new Map<string, number>())).map(([name, value]) => ({ name, value }));
  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Helpdesk Dashboard" subtitle={`${roleLabels[user.role]} · Tickets, complaints and service levels.`} period={period} onPeriod={setPeriod} deptLocked="Customer Service" onDept={() => undefined} />
      <KpiBand
        items={[
          { label: "Open tickets", icon: Headset, value: o.length, href: "/admin/helpdesk" },
          { label: "Unassigned", icon: Inbox, value: unassigned.length, tone: unassigned.length ? "warn" : undefined, href: "/admin/helpdesk" },
          { label: "High-priority complaints", icon: CircleAlert, value: highComplaints.length, tone: highComplaints.length ? "bad" : undefined },
          { label: "Awaiting first response", icon: MessageSquareText, value: awaiting.length },
          { label: "Under investigation", icon: Gauge, value: o.filter((c) => ["investigating", "in-progress"].includes(c.status)).length },
          { label: "Resolved in period", icon: FileCheck2, value: d.helpdesk.closed, context: metPct === null ? "No closed tickets yet" : `${metPct}% within SLA` },
        ]}
      />
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7" title="Unassigned and awaiting response" sub="Pick up the oldest first" actions={<PanelLink href="/admin/helpdesk">Ticket queue</PanelLink>} bodyClass="p-0">
          <QueueList cases={[...new Set([...unassigned, ...awaiting])].sort((a, b) => a.createdAt.localeCompare(b.createdAt))} showKind limit={7} empty="Every ticket has an owner and a response." moreHref="/admin/helpdesk" />
        </Panel>
        <div className="xl:col-span-5">
          <AssignedToMe cases={mine} />
        </div>
        <Panel className="xl:col-span-5" title="Service performance" sub={periodLabel(period)} actions={<PanelLink href="/admin/helpdesk/reports">Performance report</PanelLink>}>
          <Figures
            items={[
              { label: "Resolved", value: d.helpdesk.closed },
              { label: "Within SLA", value: metPct === null ? "—" : `${metPct}%` },
              { label: "Avg. resolution", value: d.helpdesk.closed ? `${Math.round(d.helpdesk.avgHours)} h` : "—" },
              { label: "SLA breached (open)", value: o.filter((c) => slaState(c) === "breached").length, tone: "warn" },
            ]}
          />
        </Panel>
        <ComplaintBlock d={d} className="xl:col-span-7" />
        <ChartPanel className="xl:col-span-12" title="Tickets by category" sub={periodLabel(period)} table={{ columns: ["Category", "Tickets"], rows: byCat.map((c) => [c.name, c.value]) }}>
          <HBar data={byCat.sort((a, b) => b.value - a.value)} color={SERIES[2]} />
        </ChartPanel>
      </div>
    </div>
  );
}

/* ───────────── HR officer ───────────── */

export function HrDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={8} />;
  const leave = d.visible;
  const pending = leave.filter((c) => c.status === "pending");
  const byDept = Array.from(employees.reduce((m, e) => m.set(e.department, (m.get(e.department) ?? 0) + 1), new Map<string, number>())).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Human Resources Dashboard" subtitle={`${roleLabels[user.role]} · Leave, people and departments.`} period={period} onPeriod={setPeriod} deptLocked="Human Resources" onDept={() => undefined} />
      <KpiBand
        items={[
          { label: "Pending leave requests", icon: CalendarClock, value: pending.length, tone: pending.length ? "warn" : undefined, href: "/admin/hr" },
          { label: "Approved in period", icon: FileCheck2, value: d.leave.filter((c) => c.status === "approved").length },
          { label: "Employees", icon: Users, value: employees.length, href: "/admin/hr/employees" },
          { label: "Departments", icon: Building2, value: byDept.length },
        ]}
      />
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7" title="Leave approvals" sub="Pending requests" actions={<PanelLink href="/admin/hr">All requests</PanelLink>} bodyClass="p-0">
          <QueueList cases={pending} empty="No leave requests are waiting for approval." />
        </Panel>
        <ChartPanel className="xl:col-span-5" title="Employees by department" table={{ columns: ["Department", "Employees"], rows: byDept.map((x) => [x.name, x.value]) }} actions={<PanelLink href="/admin/hr/employees">Directory</PanelLink>}>
          <HBar data={byDept} color={SERIES[0]} />
        </ChartPanel>
        <Panel className="xl:col-span-12" title="Recent leave decisions" bodyClass="p-0">
          <QueueList cases={leave.filter((c) => c.status !== "pending")} empty="No decisions yet." limit={5} />
        </Panel>
      </div>
    </div>
  );
}

/* ───────────── Finance officer ───────────── */

export function FinanceDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={8} />;
  const byTenant = Array.from(billingRows.filter((r) => r.status === "unpaid").reduce((m, r) => m.set(r.tenant, (m.get(r.tenant) ?? 0) + r.amount), new Map<string, number>())).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Finance Dashboard" subtitle={`${roleLabels[user.role]} · Resident company billing and receivables.`} period={period} onPeriod={setPeriod} deptLocked="Finance" onDept={() => undefined} />
      <KpiBand
        items={[
          { label: "Outstanding receivables", icon: Wallet, value: fmtETB(d.finance.outstanding), context: `${d.finance.unpaid} unpaid invoices`, href: "/admin/finance" },
          { label: "Overdue invoices", icon: CircleAlert, value: d.finance.overdue.length, tone: d.finance.overdue.length ? "bad" : undefined, context: d.finance.overdue.length ? fmtETB(d.finance.overdue.reduce((s, r) => s + r.amount, 0)) : "None overdue" },
          { label: "Collected", icon: Receipt, value: fmtETB(d.finance.collected), context: "Paid invoices on record" },
          { label: "Reconciliation", icon: KeyRound, value: "Manual", context: "Bank feed — if integrated" },
        ]}
      />
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <ChartPanel className="xl:col-span-5" title="Outstanding by resident company" sub="ETB" table={{ columns: ["Resident company", "Outstanding (ETB)"], rows: byTenant.map((x) => [x.name, x.value]) }}>
          <HBar data={byTenant} color={SERIES[0]} />
        </ChartPanel>
        <div className="min-w-0 xl:col-span-7">
          <DataTable
            rows={billingRows.filter((r) => r.status === "unpaid")}
            getRowId={(r) => r.id}
            exportName="outstanding-invoices"
            canExport={canWith(d.db, user.role, "finance", "export")}
            searchPlaceholder="Search invoice or resident company"
            pageSize={8}
            defaultSort={{ key: "d", dir: 1 }}
            columns={[
              { key: "r", header: "Invoice", cell: (r) => <span className="num">{r.ref}</span>, value: (r) => r.ref },
              { key: "t", header: "Resident company", cell: (r) => r.tenant, value: (r) => r.tenant, sortable: true },
              { key: "a", header: "Amount", align: "right", cell: (r) => fmtETB(r.amount), value: (r) => r.amount, sortable: true },
              { key: "d", header: "Due", cell: (r) => <span className={cn(isOverdue(r, TODAY) && "font-medium text-danger")}>{fmtDate(r.due)}</span>, value: (r) => r.due, sortable: true },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/* ───────────── Content (web admin, editor, approver) ───────────── */

export function ContentDashboard() {
  const user = useSession();
  const { period, setPeriod, d } = useFilters(user.role);
  if (!d) return <Skeleton rows={8} />;
  const approver = canWith(d.db, user.role, "cms", "approve");
  const items = d.db.content;
  const mineDrafts = items.filter((c) => c.status === "draft" && c.authorId === user.id);
  const revisions = items
    .flatMap((c) => c.versions.map((v) => ({ id: `${c.id}-${v.v}`, at: v.at, actor: v.by, action: `v${v.v}`, entity: c.title, detail: `${c.title} — ${v.note}` })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);
  const published = items.filter((c) => c.status === "published");
  const locales = [
    ["en", "English"],
    ["am", "Amharic"],
    ["om", "Afaan Oromo"],
  ] as const;
  return (
    <div>
      <DashHeader greeting={user.name.split(" ")[0]} title="Content Dashboard" subtitle={`${roleLabels[user.role]} · Website content, approvals and translations.`} period={period} onPeriod={setPeriod} />
      <KpiBand
        items={[
          { label: "Drafts", icon: FileText, value: d.cms.draft, context: mineDrafts.length ? `${mineDrafts.length} of them yours` : undefined, href: "/admin/cms" },
          { label: "Awaiting approval", icon: ShieldCheck, value: d.cms.review.length, tone: d.cms.review.length ? "warn" : undefined, href: "/admin/cms" },
          { label: "Approved, not published", icon: FileCheck2, value: d.cms.approved },
          { label: "Published", icon: Gauge, value: d.cms.published, context: `${d.cms.amCoverage} with Amharic translation` },
        ]}
      />
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7" title={approver ? "Approval queue" : "Submitted for review"} sub="Content in review" actions={<PanelLink href="/admin/cms">Content</PanelLink>} bodyClass="p-0">
          {d.cms.review.length === 0 ? (
            <p className="px-5 py-5 text-[13px] text-muted">Nothing is waiting for review.</p>
          ) : (
            <ul className="divide-y divide-rule">
              {d.cms.review.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 px-5 py-2.5">
                  <span className="min-w-0 flex-1">
                    <Link href={`/admin/cms/${c.id}`} className="block truncate text-[13.5px] font-medium hover:text-primary">
                      {c.title}
                    </Link>
                    <span className="text-[12px] capitalize text-muted">
                      {c.type} · updated {fmtDate(c.updatedAt)}
                    </span>
                  </span>
                  <Status s={c.status} />
                  {approver && (
                    <Btn
                      size="sm"
                      onClick={() => {
                        saveContent(c, user, "Approved for publication", "approved");
                        toast.success("Approved for publication", { description: c.title });
                      }}
                    >
                      Approve
                    </Btn>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel className="xl:col-span-5" title="Translation coverage" sub={`${published.length} published items`}>
          <ul className="space-y-2.5">
            {locales.map(([k, label]) => {
              const n = published.filter((c) => c.locales[k]).length;
              const pct = Math.round((n / (published.length || 1)) * 100);
              return (
                <li key={k} className="grid grid-cols-[104px_1fr_48px] items-center gap-3 text-[13px]">
                  <span>{label}</span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-paper">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="num text-right text-muted">{pct}%</span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel className="xl:col-span-7" title="Recent revisions" bodyClass="p-0">
          <ActivityFeed entries={revisions} />
        </Panel>
        <Panel className="xl:col-span-5" title="Shortcuts">
          <ul className="grid grid-cols-2 gap-2 text-[13px]">
            {[
              ["New content", "/admin/cms/new"],
              ["Media library", "/admin/cms/media"],
              ["Menus", "/admin/cms/menus"],
              ["News and announcements", "/admin/cms"],
            ].map(([l, h]) => (
              <li key={h + l}>
                <Link href={h} className="flex h-10 items-center rounded-lg border border-rule px-3 font-medium hover:border-primary/40 hover:bg-primary-tint/30">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
          {canWith(d.db, user.role, "marketplace", "approve") && d.market.pending > 0 && (
            <p className="mt-3 text-[12.5px] text-muted">
              Also: <Link href="/admin/marketplace" className="font-medium text-primary hover:underline">{d.market.pending} products awaiting approval</Link>
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}

/* ───────────── router ───────────── */

export function RoleDashboard() {
  const user = useSession();
  switch (user.role) {
    case "system-admin":
      return <SystemAdminDashboard />;
    case "executive":
      return <ExecutiveDashboard />;
    case "investment-officer":
      return <InvestmentDashboard />;
    case "tenant-officer":
      return <TenantServicesDashboard />;
    case "infrastructure-officer":
      return <InfrastructureDashboard />;
    case "support-officer":
      return <SupportDashboard />;
    case "hr-officer":
      return <HrDashboard />;
    case "finance-officer":
      return <FinanceDashboard />;
    default:
      return <ContentDashboard />;
  }
}
