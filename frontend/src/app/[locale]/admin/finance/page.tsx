"use client";

import { useSession } from "@/components/portal/session";
import { DataTable, fmtDate, fmtETB, Kpi, KpiGrid, PageHeader, Skeleton } from "@/components/portal/ui";
import { StatusChip } from "@/components/shared/status-chip";
import { canWith } from "@/lib/auth/access";
import { billingRows, isOverdue, type BillingRow } from "@/lib/billing";
import { useDB } from "@/lib/db/store";
import { TODAY } from "@/mocks/data/portal";

export default function Page() {
  const db = useDB();
  const me = useSession();
  if (!db) return <Skeleton />;
  const out = billingRows.filter((r) => r.status === "unpaid");
  const overdue = billingRows.filter((r) => isOverdue(r, TODAY));
  const sum = (rows: BillingRow[]) => rows.reduce((s, r) => s + r.amount, 0);
  return (
    <div>
      <PageHeader title="Billing overview" description="Resident company invoices and receivables. Read-only until the ERP / finance integration is approved." />
      <KpiGrid cols={4}>
        <Kpi label="Outstanding" value={fmtETB(sum(out))} sub={`${out.length} unpaid invoices`} />
        <Kpi label="Overdue" value={overdue.length} sub={overdue.length ? fmtETB(sum(overdue)) : "None"} tone={overdue.length ? "danger" : undefined} />
        <Kpi label="Collected" value={fmtETB(sum(billingRows.filter((r) => r.status === "paid")))} tone="success" />
        <Kpi label="Reconciliation" value="Manual" sub="Bank feed — if integrated" />
      </KpiGrid>
      <div className="mt-5">
        <DataTable<BillingRow>
          rows={billingRows}
          getRowId={(r) => r.id}
          exportName="receivables"
          canExport={canWith(db, me.role, "finance", "export")}
          searchPlaceholder="Search invoice or resident company"
          dateRange={{ label: "Due", value: (r) => r.due }}
          columns={[
            { key: "r", header: "Invoice", cell: (r) => <span className="num">{r.ref}</span>, value: (r) => r.ref },
            { key: "t", header: "Resident company", cell: (r) => r.tenant, value: (r) => r.tenant, sortable: true },
            { key: "p", header: "Period", cell: (r) => <span className="text-muted">{r.period}</span>, value: (r) => r.period },
            { key: "i", header: "Item", cell: (r) => r.item, value: (r) => r.item },
            { key: "a", header: "Amount", align: "right", cell: (r) => fmtETB(r.amount), value: (r) => r.amount, sortable: true },
            { key: "d", header: "Due", cell: (r) => <span className={isOverdue(r, TODAY) ? "font-medium text-danger" : undefined}>{fmtDate(r.due)}</span>, value: (r) => r.due, sortable: true },
            { key: "s", header: "Status", cell: (r) => <StatusChip tone={r.status === "paid" ? "success" : isOverdue(r, TODAY) ? "danger" : "warning"}>{r.status === "paid" ? "Paid" : isOverdue(r, TODAY) ? "Overdue" : "Unpaid"}</StatusChip>, value: (r) => r.status },
          ]}
          filters={[{ key: "s", label: "Status", options: ["paid", "unpaid"], match: (r, v) => r.status === v }]}
        />
      </div>
    </div>
  );
}
