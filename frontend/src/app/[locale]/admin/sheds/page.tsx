"use client";

import { DataTable, Kpi, KpiGrid, PageHeader } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { tenants } from "@/mocks/data/content";
import { sheds } from "@/mocks/data/sheds";
import type { Shed } from "@/types";

const tone = { available: "success", reserved: "warning", occupied: "info", "under-construction": "neutral" } as const;

export default function Page() {
  const count = (s: string) => sheds.filter((x) => x.status === s).length;
  return (
    <div>
      <PageHeader title="Factory sheds register" description="Allocation status of every shed. Integrates with GIS / estate management when available." />
      <KpiGrid>
        <Kpi label="Total sheds" value={sheds.length} />
        <Kpi label="Occupied" value={count("occupied")} />
        <Kpi label="Available" value={count("available")} tone="success" />
        <Kpi label="Reserved / under construction" value={count("reserved") + count("under-construction")} />
      </KpiGrid>
      <div className="mt-6">
        <DataTable<Shed>
          rows={sheds}
          pageSize={24}
          exportName="sheds"
          columns={[
            { key: "c", header: "Shed", cell: (s) => <span className="font-medium tabular">{s.code}</span>, value: (s) => s.code, sortable: true },
            { key: "z", header: "Zone", cell: (s) => `${s.zone} · P${s.phase}`, value: (s) => s.zone },
            { key: "a", header: "Area m²", cell: (s) => <span className="tabular">{s.areaSqm.toLocaleString()}</span>, value: (s) => s.areaSqm, sortable: true },
            { key: "p", header: "Power kVA", cell: (s) => <span className="tabular">{s.powerKva}</span>, value: (s) => s.powerKva, sortable: true },
            { key: "s", header: "Status", cell: (s) => <StatusChip tone={tone[s.status]}>{s.status.replace("-", " ")}</StatusChip>, value: (s) => s.status },
            { key: "t", header: "Tenant", cell: (s) => tenants.find((t) => t.shedCode === s.code)?.name ?? <span className="text-subtle">—</span>, value: (s) => tenants.find((t) => t.shedCode === s.code)?.name ?? "" },
          ]}
          filters={[
            { key: "s", label: "Status", options: ["available", "reserved", "occupied", "under-construction"], match: (s, v) => s.status === v },
            { key: "z", label: "Zone", options: ["North", "South"], match: (s, v) => s.zone === v },
          ]}
        />
      </div>
    </div>
  );
}
