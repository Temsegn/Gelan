"use client";

import { useSession } from "@/components/portal/session";
import { BtnLink, DL, PageHeader, Panel } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { tenants } from "@/mocks/data/content";
import { utilityStatus } from "@/mocks/data/portal";
import { sheds } from "@/mocks/data/sheds";

export default function Page() {
  const user = useSession();
  const tenant = tenants.find((t) => t.id === user.tenantId);
  const shed = sheds.find((s) => s.code === tenant?.shedCode) ?? sheds[0];
  const tone = (s: string) => (s === "operational" ? "success" : s === "degraded" ? "warning" : "danger") as never;
  return (
    <div>
      <PageHeader title="Factory and facility information" description="Specifications of your allocated facility and the status of shared utilities." actions={<BtnLink href="/portal/tenant/requests/new?kind=utility-request" variant="outline">Request utility change</BtnLink>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title={`Shed ${shed.code}`}>
          <DL
            items={[
              { label: "Zone / phase", value: `${shed.zone} · Phase ${shed.phase}` },
              { label: "Floor area", value: `${shed.areaSqm.toLocaleString()} m²` },
              { label: "Plot area", value: `${shed.plotSqm.toLocaleString()} m²` },
              { label: "Clear height", value: `${shed.heightM} m` },
              { label: "Power allocation", value: `${shed.powerKva} kVA` },
              { label: "Crane-ready", value: shed.craneReady ? "Yes" : "No" },
              { label: "Water meter", value: `WM-${shed.code}` },
              { label: "Electricity meter", value: `EM-${shed.code}` },
              { label: "Lease start", value: `1 March ${tenant?.since ?? 2023}` },
              { label: "Lease term", value: "10 years (sample)" },
            ]}
          />
        </Panel>
        <Panel title="Shared utility status">
          <ul className="divide-y divide-rule">
            {utilityStatus.map((u) => (
              <li key={u.system} className="flex items-start justify-between gap-4 py-3">
                <span>
                  <span className="block text-[14px] font-medium">{u.system}</span>
                  {u.note && <span className="text-[13px] text-muted">{u.note}</span>}
                </span>
                <StatusChip tone={tone(u.status)}>{u.status}</StatusChip>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Emergency contacts" className="xl:col-span-2">
          <DL cols={3} items={[{ label: "Security control room", value: "+251 11 000 0199 (24/7)" }, { label: "Utilities duty engineer", value: "+251 11 000 0116" }, { label: "Fire & medical", value: "+251 11 000 0911" }]} />
        </Panel>
      </div>
    </div>
  );
}
