"use client";

import { ChartPanel, SERIES, TrendLine } from "@/components/portal/charts";
import { CaseTable } from "@/components/portal/cases";
import { PageHeader, Panel, Skeleton } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { useDB } from "@/lib/db/store";
import { utilityConsumption, utilityStatus } from "@/mocks/data/portal";

export default function Page() {
  const db = useDB();
  if (!db) return <Skeleton />;
  return (
    <div>
      <PageHeader title="Infrastructure & utilities" description="Service status, consumption and utility/maintenance work orders. Meter data shown when utility monitoring is integrated." />
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Service status" className="xl:col-span-1">
          <ul className="divide-y divide-rule">
            {utilityStatus.map((u) => (
              <li key={u.system} className="py-3">
                <p className="flex items-center justify-between gap-3 text-[14px]">{u.system}<StatusChip tone={u.status === "operational" ? "success" : u.status === "degraded" ? "warning" : "danger"}>{u.status}</StatusChip></p>
                {u.note && <p className="text-[12px] text-muted">{u.note}</p>}
              </li>
            ))}
          </ul>
        </Panel>
        <ChartPanel title="Electricity (MWh / month)" table={{ columns: ["Month", "MWh"], rows: utilityConsumption.map((u) => [u.month, u.power]) }}>
          <TrendLine data={utilityConsumption.map((u) => ({ name: u.month, v: u.power }))} dataKey="v" label="MWh" />
        </ChartPanel>
        <ChartPanel title="Water (thousand m³ / month)" table={{ columns: ["Month", "k m³"], rows: utilityConsumption.map((u) => [u.month, u.water]) }}>
          <TrendLine data={utilityConsumption.map((u) => ({ name: u.month, v: u.water }))} dataKey="v" label="k m³" color={SERIES[2]} />
        </ChartPanel>
      </div>
      <h2 className="mb-4 mt-10 font-serif text-[22px] font-semibold">Utility & maintenance work orders</h2>
      <CaseTable cases={db.cases.filter((c) => c.kind === "utility-request" || c.kind === "maintenance-request")} viewer="staff" showOwner showKind showAssignee exportName="work-orders" />
    </div>
  );
}
