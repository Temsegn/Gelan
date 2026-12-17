"use client";

import { toast } from "sonner";
import { Btn, DataTable, fmtDate, fmtETB, Kpi, KpiGrid, PageHeader } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { invoices } from "@/mocks/data/portal";

type Inv = (typeof invoices)[number];

export default function Page() {
  const unpaid = invoices.filter((i) => i.status === "unpaid");
  return (
    <div>
      <PageHeader title="Billing and payments" description="Invoices for lease, service charges and metered utilities." />
      <p className="mb-6 border-l-2 border-info bg-info/5 px-5 py-3 text-[14px]">
        Shown for information. Online payment will be enabled only when integration with the park&apos;s finance system is approved.
      </p>
      <KpiGrid cols={3}>
        <Kpi label="Outstanding" value={<span className="text-[24px]">{fmtETB(unpaid.reduce((s, i) => s + i.amount, 0))}</span>} tone="danger" />
        <Kpi label="Next due" value={<span className="text-[24px]">{fmtDate(unpaid.map((i) => i.due).sort()[0])}</span>} />
        <Kpi label="Paid this year" value={<span className="text-[24px]">{fmtETB(invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0))}</span>} tone="success" />
      </KpiGrid>
      <div className="mt-8">
        <DataTable<Inv>
          rows={invoices}
          exportName="invoices"
          columns={[
            { key: "ref", header: "Invoice", cell: (i) => <span className="tabular">{i.ref}</span>, value: (i) => i.ref },
            { key: "item", header: "Item", cell: (i) => i.item, value: (i) => i.item },
            { key: "period", header: "Period", cell: (i) => i.period, value: (i) => i.period },
            { key: "amount", header: "Amount", cell: (i) => <span className="tabular">{fmtETB(i.amount)}</span>, value: (i) => i.amount, className: "text-right", sortable: true },
            { key: "due", header: "Due", cell: (i) => fmtDate(i.due), value: (i) => i.due, sortable: true },
            { key: "status", header: "Status", cell: (i) => <StatusChip tone={i.status === "paid" ? "success" : "danger"}>{i.status}</StatusChip>, value: (i) => i.status },
            { key: "pdf", header: "", cell: (i) => <Btn size="sm" variant="outline" onClick={() => toast(`Downloading ${i.ref}.pdf`)}>PDF</Btn> },
          ]}
          filters={[{ key: "status", label: "Status", options: ["paid", "unpaid"], match: (i, v) => i.status === v }]}
        />
      </div>
    </div>
  );
}
