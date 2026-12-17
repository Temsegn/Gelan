"use client";

import { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ChartPanel, Donut, HBar, Meter, SERIES, StackedBars, TrendLine } from "@/components/portal/charts";
import { CaseMiniList } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { Btn, Kpi, KpiGrid, PageHeader, Panel, Skeleton } from "@/components/portal/ui";
import { SampleMark } from "@/components/shared/sample-mark";
import { StatusChip } from "@/components/shared/status-chip";
import { can, roleLabels } from "@/lib/auth/roles";
import { helpdeskKinds, isClosed, statusLabel, tenantServiceKinds, type CaseRecord } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { tenants } from "@/mocks/data/content";
import { employmentByTenant, TODAY, utilityConsumption, utilityStatus, websiteTraffic } from "@/mocks/data/portal";
import { getSector, sectors } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";

const periods = [
  { id: "7", label: "Last 7 days" },
  { id: "30", label: "Last 30 days" },
  { id: "90", label: "Last 90 days" },
  { id: "365", label: "Last 12 months" },
];
const departments = ["All departments", "Investment", "Tenant Services", "Infrastructure", "Customer Service", "Marketplace", "Human Resources"];

const countBy = <T,>(rows: T[], key: (r: T) => string) => {
  const m = new Map<string, number>();
  rows.forEach((r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1));
  return m;
};

export default function ManagementDashboard() {
  const db = useDB();
  const user = useSession();
  const [period, setPeriod] = useState("90");
  const [dept, setDept] = useState(departments[0]);

  const data = useMemo(() => {
    if (!db) return null;
    const since = new Date(TODAY).getTime() - Number(period) * 86400000;
    const inPeriod = (c: CaseRecord) => new Date(c.createdAt).getTime() >= since;
    const cases = db.cases.filter((c) => inPeriod(c) && (dept === departments[0] || c.department === dept));

    const inquiries = cases.filter((c) => c.kind === "investment-inquiry");
    const apps = cases.filter((c) => c.kind === "investment-application" && c.status !== "draft");
    const investorsRegistered = new Set(db.cases.filter((c) => c.kind.startsWith("investment")).map((c) => c.ownerId)).size;
    const tenantReqs = cases.filter((c) => tenantServiceKinds.includes(c.kind) && c.kind !== "profile-update");
    const complaints = cases.filter((c) => c.kind === "complaint" || (c.kind === "ticket" && c.category === "Complaint"));
    const tickets = cases.filter((c) => helpdeskKinds.includes(c.kind));
    const occupied = sheds.filter((s) => s.status === "occupied").length;
    const available = sheds.filter((s) => s.status === "available").length;
    const operational = sheds.filter((s) => s.status !== "under-construction").length;

    // Weekly inquiries + applications trend (12 buckets max)
    const buckets = Math.min(12, Math.max(4, Math.round(Number(period) / 7)));
    const span = (Number(period) * 86400000) / buckets;
    const trend = Array.from({ length: buckets }, (_, i) => {
      const start = since + i * span;
      const end = start + span;
      const n = (k: string) => db.cases.filter((c) => c.kind === k && new Date(c.createdAt).getTime() >= start && new Date(c.createdAt).getTime() < end).length;
      return { name: new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), inquiries: n("investment-inquiry"), applications: n("investment-application") };
    });

    const appStatus = ["submitted", "screening", "documents-requested", "evaluation", "approved", "allocated", "rejected"].map((s) => ({ name: statusLabel(s), value: apps.filter((a) => a.status === s).length }));
    const zones = ["North", "South"].map((z) => ({
      name: `${z} zone`,
      occupied: sheds.filter((s) => s.zone === z && s.status === "occupied").length,
      reserved: sheds.filter((s) => s.zone === z && s.status === "reserved").length,
      available: sheds.filter((s) => s.zone === z && s.status === "available").length,
    }));
    const sectorDist = sectors.map((s) => ({ name: s.name.en.split(" and ")[0], value: tenants.filter((t) => t.sector === s.slug).length })).filter((d) => d.value > 0);
    const complaintStatus = ["received", "open", "investigating", "in-progress", "resolved", "closed"].map((s) => ({ name: statusLabel(s), value: complaints.filter((c) => c.status === s).length })).filter((d) => d.value > 0);
    const reqByKind = Array.from(countBy(tenantReqs, (c) => c.kind)).map(([k, v]) => ({ name: statusLabel(k.replace("-request", "")), value: v }));
    const resolved = tickets.filter(isClosed);
    const products = db.products;
    const marketCases = cases.filter((c) => c.kind === "product-inquiry" || c.kind === "connection");

    return { cases, inquiries, apps, investorsRegistered, tenantReqs, complaints, tickets, resolved, occupied, available, operational, trend, appStatus, zones, sectorDist, complaintStatus, reqByKind, products, marketCases };
  }, [db, period, dept]);

  if (!db || !data) return <Skeleton rows={10} />;
  const d = data;
  const r = user.role;
  const show = { inv: can(r, "investment"), ten: can(r, "tenant-services"), infra: can(r, "infrastructure"), help: can(r, "helpdesk"), mkt: can(r, "marketplace"), rep: can(r, "reports") };
  const full = show.rep || r === "system-admin";

  const exportCsv = () => {
    const rows = [
      ["Indicator", "Value"],
      ["Period (days)", period],
      ["Department", dept],
      ["Investment inquiries", d.inquiries.length],
      ["Registered investors", d.investorsRegistered],
      ["Investment applications", d.apps.length],
      ["Factory sheds occupied", d.occupied],
      ["Factory sheds available", d.available],
      ["Occupancy rate %", Math.round((d.occupied / d.operational) * 100)],
      ["Registered tenants", tenants.length],
      ["Tenant service requests", d.tenantReqs.length],
      ["Complaints", d.complaints.length],
      ["Helpdesk tickets", d.tickets.length],
      ["Tickets resolved", d.resolved.length],
      ["Products listed", d.products.filter((p) => p.status === "approved").length],
      ["Marketplace inquiries", d.marketCases.length],
    ];
    const csv = rows.map((x) => x.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `management-dashboard-${period}d.csv`;
    a.click();
  };

  const myQueue = db.cases.filter((c) => c.assigneeId === user.id && !isClosed(c)).slice(0, 6);

  return (
    <div className="print:text-[12px]">
      <PageHeader
        title="Management dashboard"
        description={`${roleLabels[r]} · indicators shown according to your role. Sample data until systems are integrated.`}
        actions={
          <>
            <Btn variant="outline" onClick={exportCsv}>
              <Download className="size-4" /> Export CSV
            </Btn>
            <Btn variant="outline" onClick={() => window.print()}>
              <Printer className="size-4" /> Print / PDF
            </Btn>
          </>
        }
      />

      {/* Filters — one row, above all charts */}
      <div className="mb-6 flex flex-wrap items-center gap-4 border border-rule bg-white px-4 py-3 print:hidden">
        <div role="group" aria-label="Reporting period" className="flex border border-rule-strong text-[13px]">
          {periods.map((p) => (
            <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)} className={period === p.id ? "bg-ink px-3 py-1.5 text-white" : "px-3 py-1.5 text-ink-soft hover:bg-paper"}>
              {p.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[13px]">
          <span className="text-muted">Department</span>
          <select value={dept} onChange={(e) => setDept(e.target.value)} className="h-8 border border-rule-strong bg-white px-2 text-[13px]">
            {departments.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <SampleMark label="Sample data" className="ml-auto" />
      </div>

      <KpiGrid cols={full ? 6 : 4}>
        {(show.inv || full) && <Kpi label="Investment inquiries" value={d.inquiries.length} sub={`${d.inquiries.filter((c) => !isClosed(c)).length} awaiting response`} href="/admin/investment?kind=investment-inquiry" />}
        {(show.inv || full) && <Kpi label="Registered investors" value={d.investorsRegistered} />}
        {(show.inv || full) && <Kpi label="Applications" value={d.apps.length} sub={`${d.apps.filter((a) => !isClosed(a)).length} in process`} href="/admin/investment?kind=investment-application" />}
        <Kpi label="Shed occupancy" value={`${Math.round((d.occupied / d.operational) * 100)}%`} sub={`${d.available} available`} href={show.inv ? "/admin/sheds" : undefined} />
        <Kpi label="Registered tenants" value={tenants.length} href={show.ten ? "/admin/tenants" : undefined} />
        {(show.ten || show.help || full) && <Kpi label="Open service requests" value={d.tenantReqs.filter((c) => !isClosed(c)).length} sub={`${d.tenantReqs.length} in period`} href={show.ten ? "/admin/tenant-services" : undefined} />}
      </KpiGrid>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        {(show.inv || full) && (
          <ChartPanel title="Inquiries and applications received" sub={periods.find((p) => p.id === period)?.label} table={{ columns: ["Period ending", "Inquiries", "Applications"], rows: d.trend.map((t) => [t.name, t.inquiries, t.applications]) }}>
            <StackedBars data={d.trend} keys={[{ key: "inquiries", label: "Inquiries", color: SERIES[0] }, { key: "applications", label: "Applications", color: SERIES[2] }]} />
          </ChartPanel>
        )}
        {(show.inv || full) && (
          <ChartPanel title="Application processing status" sub={`${d.apps.length} applications`} table={{ columns: ["Status", "Applications"], rows: d.appStatus.map((a) => [a.name, a.value]) }}>
            <HBar data={d.appStatus} color={SERIES[2]} />
          </ChartPanel>
        )}

        <Panel title="Factory shed occupancy">
          <Meter value={d.occupied} total={d.operational} label="operational sheds occupied" />
          <div className="mt-6">
            <StackedBars
              height={200}
              data={d.zones}
              keys={[
                { key: "occupied", label: "Occupied", color: SERIES[0] },
                { key: "reserved", label: "Reserved", color: SERIES[1] },
                { key: "available", label: "Available", color: SERIES[2] },
              ]}
            />
          </div>
          <p className="mt-3 text-[12px] text-muted">{sheds.filter((s) => s.status === "under-construction").length} sheds under construction excluded.</p>
        </Panel>

        <ChartPanel title="Industrial sector distribution" sub="Registered tenants by sector" table={{ columns: ["Sector", "Tenants"], rows: d.sectorDist.map((s) => [s.name, s.value]) }}>
          <Donut data={d.sectorDist} centerLabel="Tenants" centerValue={tenants.length} />
        </ChartPanel>

        {(show.ten || full) && (
          <ChartPanel title="Tenant service requests" sub="By type, in period" table={{ columns: ["Type", "Requests"], rows: d.reqByKind.map((x) => [x.name, x.value]) }}>
            <HBar data={d.reqByKind} color={SERIES[0]} />
          </ChartPanel>
        )}
        {(show.help || show.ten || full) && (
          <ChartPanel title="Complaint resolution status" sub={`${d.complaints.length} complaints`} table={{ columns: ["Status", "Complaints"], rows: d.complaintStatus.map((x) => [x.name, x.value]) }}>
            <HBar data={d.complaintStatus} color={SERIES[3]} />
          </ChartPanel>
        )}

        {(show.infra || full) && (
          <Panel title="Infrastructure service status" actions={<Link href="/admin/infrastructure" className="text-[13px] text-primary hover:underline">Details →</Link>}>
            <ul className="divide-y divide-rule">
              {utilityStatus.map((u) => (
                <li key={u.system} className="flex items-start justify-between gap-4 py-2.5">
                  <span>
                    <span className="block text-[14px]">{u.system}</span>
                    {u.note && <span className="text-[12px] text-muted">{u.note}</span>}
                  </span>
                  <StatusChip tone={u.status === "operational" ? "success" : u.status === "degraded" ? "warning" : "danger"}>{u.status}</StatusChip>
                </li>
              ))}
            </ul>
          </Panel>
        )}
        {(show.infra || full) && (
          <div className="grid gap-6">
            <ChartPanel title="Electricity consumption" sub="MWh per month · park total · if integrated" table={{ columns: ["Month", "MWh"], rows: utilityConsumption.map((u) => [u.month, u.power]) }}>
              <TrendLine data={utilityConsumption.map((u) => ({ name: u.month, power: u.power }))} dataKey="power" label="Electricity (MWh)" height={150} />
            </ChartPanel>
            <ChartPanel title="Water consumption" sub="Thousand m³ per month · if integrated" table={{ columns: ["Month", "Thousand m³"], rows: utilityConsumption.map((u) => [u.month, u.water]) }}>
              <TrendLine data={utilityConsumption.map((u) => ({ name: u.month, water: u.water }))} dataKey="water" label="Water (k m³)" color={SERIES[2]} height={150} />
            </ChartPanel>
          </div>
        )}

        {(show.mkt || full) && (
          <Panel title="Product and marketplace activity" actions={<Link href="/admin/marketplace" className="text-[13px] text-primary hover:underline">Approvals →</Link>}>
            <dl className="grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-4">
              {[
                ["Published products", d.products.filter((p) => p.status === "approved").length],
                ["Awaiting approval", d.products.filter((p) => p.status === "pending").length],
                ["Buyer inquiries", d.marketCases.filter((c) => c.kind === "product-inquiry").length],
                ["Connection requests", d.marketCases.filter((c) => c.kind === "connection").length],
              ].map(([k, v]) => (
                <div key={k} className="bg-white p-4">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-subtle">{k}</dt>
                  <dd className="mt-1 font-serif text-[26px] font-semibold tabular">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        )}
        {full && (
          <ChartPanel title="Website visitors" sub="Monthly unique visitors (web analytics)" table={{ columns: ["Month", "Visitors", "Page views"], rows: websiteTraffic.map((w) => [w.month, w.visitors, w.pageviews]) }}>
            <TrendLine data={websiteTraffic.map((w) => ({ name: w.month, visitors: w.visitors }))} dataKey="visitors" label="Visitors" color={SERIES[4]} height={200} />
          </ChartPanel>
        )}
        {full && (
          <Panel title="Employment by tenant" actions={<SampleMark label="Unverified" />}>
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-rule text-left text-[11px] uppercase tracking-[0.08em] text-subtle">
                  <th className="py-2 font-medium">Company</th>
                  <th className="py-2 font-medium">Sector</th>
                  <th className="py-2 text-right font-medium">Employees</th>
                </tr>
              </thead>
              <tbody className="tabular">
                {employmentByTenant.map((e, i) => (
                  <tr key={e.company} className="border-b border-rule last:border-0">
                    <td className="py-2">{e.company}</td>
                    <td className="py-2 text-muted">{getSector(tenants[i].sector)?.name.en.split(" and ")[0]}</td>
                    <td className="py-2 text-right">{e.employees}</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td className="py-2">Total</td>
                  <td />
                  <td className="py-2 text-right">{employmentByTenant.reduce((s, e) => s + e.employees, 0).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </Panel>
        )}

        <Panel title="Assigned to me" className="xl:col-span-2" actions={<Link href="/admin/features" className="text-[13px] text-primary hover:underline">All features →</Link>}>
          <CaseMiniList cases={myQueue} viewer="staff" empty="Nothing is assigned to you right now." />
        </Panel>
      </div>
    </div>
  );
}
