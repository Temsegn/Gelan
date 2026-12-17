"use client";

import { AlertOctagon, AlertTriangle, CheckCircle2 } from "lucide-react";
import { NotIntegrated } from "@/components/portal/charts";
import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { Kpi, KpiGrid, PageHeader, Panel, Skeleton } from "@/components/portal/ui";
import { caseVisible } from "@/lib/auth/access";
import { isClosed, statusLabel } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import { utilityStatus } from "@/mocks/data/portal";

const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const orders = db.cases.filter((c) => (c.kind === "utility-request" || c.kind === "maintenance-request") && caseVisible(db, user.role, c));
  const openOrders = orders.filter((c) => !isClosed(c));
  const issues = utilityStatus.filter((u) => u.status !== "operational");
  return (
    <div>
      <PageHeader title="Utility status" description="Service status of park infrastructure and the utility and maintenance work orders raised by tenants." />
      <KpiGrid>
        <Kpi label="Services operational" value={`${utilityStatus.length - issues.length} / ${utilityStatus.length}`} />
        <Kpi label="Outages" value={issues.filter((i) => i.status === "outage").length} tone={issues.some((i) => i.status === "outage") ? "danger" : undefined} />
        <Kpi label="Degraded" value={issues.filter((i) => i.status === "degraded").length} tone={issues.some((i) => i.status === "degraded") ? "warning" : undefined} />
        <Kpi label="Open work orders" value={openOrders.length} sub={`${orders.length} in total`} />
      </KpiGrid>

      <Panel className="mt-5" title="Service status" sub="Updated by the infrastructure team" bodyClass="p-0">
        <ul className="divide-y divide-rule">
          {utilityStatus.map((u) => {
            const Icon = u.status === "operational" ? CheckCircle2 : u.status === "degraded" ? AlertTriangle : AlertOctagon;
            return (
              <li key={u.system} id={anchor(u.system)} className={cn("relative grid scroll-mt-20 gap-1 px-5 py-3 target:bg-primary-tint/40 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)_160px] md:items-center", u.status === "outage" && "bg-danger/[0.035]")}>
                {u.status !== "operational" && <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px]", u.status === "outage" ? "bg-danger" : "bg-[#d39b2a]")} />}
                <span className="font-medium">{u.system}</span>
                <span className="text-[13px] text-muted">{u.note || "No issues reported"}</span>
                <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium md:justify-end", u.status === "operational" ? "text-success" : u.status === "degraded" ? "text-warning" : "text-danger")}>
                  <Icon className="size-4" strokeWidth={1.75} /> {statusLabel(u.status)}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title="Electricity consumption" sub="MWh per month · Park total · If integrated">
          <NotIntegrated months={MONTHS} unit="metered electricity" source="the utility metering system" />
        </Panel>
        <Panel title="Water consumption" sub="Thousand m³ per month · If integrated">
          <NotIntegrated months={MONTHS} unit="metered water" source="the water metering system" />
        </Panel>
      </div>

      <h2 className="mb-3 mt-8 text-[15px] font-semibold">Utility and maintenance work orders</h2>
      <CaseTable cases={orders} viewer="staff" showOwner showKind showAssignee exportName="work-orders" />
    </div>
  );
}
