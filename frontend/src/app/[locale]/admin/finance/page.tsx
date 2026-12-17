"use client";

import { DataTable, fmtDate, fmtETB, Kpi, KpiGrid, PageHeader } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { tenants } from "@/mocks/data/content";
import { invoices } from "@/mocks/data/portal";

const rows = tenants.flatMap((t, i) => invoices.slice(0, 3).map((inv, j) => ({ ...inv, id: `${t.id}-${j}`, ref: `${inv.ref}-${i + 1}`, tenant: t.name, amount: Math.round(inv.amount * (0.6 + ((i * 7 + j) % 5) / 5)) })));
type R = (typeof rows)[number];

export default function Page() {
  const out = rows.filter((r) => r.status === "unpaid");
  return (
    <div>
      <PageHeader title="Billing overview" description="Tenant invoices and receivables. Read-only until ERP / finance integration is approved." />
      <KpiGrid cols={3}>
        <Kpi label="Receivables" value={<span className="text-[24px]">{fmtETB(out.reduce((s, r) => s + r.amount, 0))}</span>} tone="danger" />
        <Kpi label="Unpaid invoices" value={out.length} />
        <Kpi label="Collected (period)" value={<span className="text-[24px]">{fmtETB(rows.filter((r) => r.status === "paid").reduce((s, r) => s + r.amount, 0))}</span>} tone="success" />
      </KpiGrid>
      <div className="mt-6">
        <DataTable<R>
          rows={rows}
          exportName="receivables"
          columns={[
            { key: "r", header: "Invoice", cell: (r) => <span className="tabular">{r.ref}</span>, value: (r) => r.ref },
            { key: "t", header: "Tenant", cell: (r) => r.tenant, value: (r) => r.tenant, sortable: true },
            { key: "i", header: "Item", cell: (r) => r.item, value: (r) => r.item },
            { key: "a", header: "Amount", cell: (r) => <span className="tabular">{fmtETB(r.amount)}</span>, value: (r) => r.amount, sortable: true },
            { key: "d", header: "Due", cell: (r) => fmtDate(r.due), value: (r) => r.due, sortable: true },
            { key: "s", header: "Status", cell: (r) => <StatusChip tone={r.status === "paid" ? "success" : "danger"}>{r.status}</StatusChip>, value: (r) => r.status },
          ]}
          filters={[{ key: "s", label: "Status", options: ["paid", "unpaid"], match: (r, v) => r.status === v }]}
        />
      </div>
    </div>
  );
}
