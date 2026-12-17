"use client";

import { useState } from "react";
import { Drawer } from "@/components/app/kit";
import { OccupancyUnits } from "@/components/dashboard/widgets";
import { useSession } from "@/components/portal/session";
import { BtnLink, DataTable, DL, Kpi, KpiGrid, PageHeader, Panel, Skeleton } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { canWith } from "@/lib/auth/access";
import { statusLabel } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { tenants } from "@/mocks/data/content";
import { getSector } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";
import type { Shed } from "@/types";

const tone = { available: "success", reserved: "warning", occupied: "info", "under-construction": "neutral" } as const;

export default function Page() {
  const db = useDB();
  const me = useSession();
  const [sel, setSel] = useState<Shed | null>(null);
  if (!db) return <Skeleton />;
  const count = (s: string) => sheds.filter((x) => x.status === s).length;
  const operational = sheds.length - count("under-construction");
  const tenantOf = (s: Shed) => tenants.find((t) => t.shedCode === s.code);
  return (
    <div>
      <PageHeader title="Factory sheds" description="Allocation status of every shed in the register." />
      <KpiGrid>
        <Kpi label="Operational sheds" value={operational} sub={`${count("under-construction")} under construction`} />
        <Kpi label="Occupied" value={count("occupied")} sub={`${Math.round((count("occupied") / operational) * 100)}% occupancy`} />
        <Kpi label="Reserved" value={count("reserved")} />
        <Kpi label="Available" value={count("available")} tone="success" />
      </KpiGrid>
      <Panel className="mt-5" title="Occupancy by zone">
        <OccupancyUnits
          occ={{
            operational,
            occupied: count("occupied"),
            reserved: count("reserved"),
            available: count("available"),
            construction: count("under-construction"),
            pct: Math.round((count("occupied") / operational) * 100),
            zones: ["North", "South"].map((z) => ({ zone: z, sheds: sheds.filter((s) => s.zone === z) })),
          }}
        />
      </Panel>
      <div className="mt-5">
        <DataTable<Shed>
          rows={sheds}
          getRowId={(s) => s.code}
          pageSize={25}
          exportName="sheds"
          canExport={canWith(db, me.role, "investment", "export")}
          onRowClick={setSel}
          searchPlaceholder="Search shed or tenant"
          columns={[
            { key: "c", header: "Shed", cell: (s) => <span className="num font-medium">{s.code}</span>, value: (s) => s.code, sortable: true },
            { key: "z", header: "Zone", cell: (s) => `${s.zone} · Phase ${s.phase}`, value: (s) => s.zone, sortable: true },
            { key: "a", header: "Floor area m²", align: "right", cell: (s) => s.areaSqm.toLocaleString(), value: (s) => s.areaSqm, sortable: true },
            { key: "pl", header: "Plot m²", align: "right", hidden: true, cell: (s) => s.plotSqm.toLocaleString(), value: (s) => s.plotSqm, sortable: true },
            { key: "p", header: "Power kVA", align: "right", cell: (s) => s.powerKva, value: (s) => s.powerKva, sortable: true },
            { key: "s", header: "Status", cell: (s) => <StatusChip tone={tone[s.status]}>{statusLabel(s.status)}</StatusChip>, value: (s) => s.status },
            { key: "t", header: "Tenant", cell: (s) => tenantOf(s)?.name ?? <span className="text-subtle">—</span>, value: (s) => tenantOf(s)?.name ?? "" },
          ]}
          filters={[
            { key: "s", label: "Status", options: ["available", "reserved", "occupied", "under-construction"], match: (s, v) => s.status === v },
            { key: "z", label: "Zone", options: ["North", "South"], match: (s, v) => s.zone === v },
          ]}
        />
      </div>
      <Drawer
        open={!!sel}
        onOpenChange={(o) => !o && setSel(null)}
        title={sel && `Shed ${sel.code}`}
        description={sel && `${sel.zone} Zone · Phase ${sel.phase}`}
        footer={
          sel?.status === "available" && canWith(db, me.role, "investment", "update") ? (
            <BtnLink size="sm" href="/admin/investment?kind=investment-application">
              Allocate from an application
            </BtnLink>
          ) : undefined
        }
      >
        {sel && (
          <DL
            items={[
              { label: "Status", value: <StatusChip tone={tone[sel.status]}>{statusLabel(sel.status)}</StatusChip> },
              { label: "Tenant", value: tenantOf(sel)?.name },
              { label: "Floor area", value: `${sel.areaSqm.toLocaleString()} m²` },
              { label: "Plot", value: `${sel.plotSqm.toLocaleString()} m²` },
              { label: "Clear height", value: `${sel.heightM} m` },
              { label: "Power", value: `${sel.powerKva} kVA` },
              { label: "Crane-ready", value: sel.craneReady ? "Yes" : "No" },
              { label: "Suitable for", value: sel.suitableFor.map((s) => getSector(s)?.name.en).filter(Boolean).join(", ") },
            ]}
          />
        )}
      </Drawer>
    </div>
  );
}
