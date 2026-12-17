"use client";

import { DataTable, fmtDateTime, PageHeader, Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";
import type { AuditEntry } from "@/mocks/data/portal";

export default function Page() {
  const db = useDB();
  if (!db) return <Skeleton />;
  const actions = Array.from(new Set(db.audit.map((a) => a.action.split(".")[0])));
  return (
    <div>
      <PageHeader title="Audit log" description="Tamper-evident record of administrative and workflow actions. Retained per the data protection policy." />
      <DataTable<AuditEntry>
        rows={db.audit}
        pageSize={20}
        exportName="audit-log"
        searchPlaceholder="Search actor, entity or detail"
        columns={[
          { key: "t", header: "Time", cell: (a) => <span className="whitespace-nowrap tabular">{fmtDateTime(a.at)}</span>, value: (a) => a.at, sortable: true },
          { key: "u", header: "Actor", cell: (a) => <span><span className="block">{a.actor}</span><span className="text-[12px] text-muted">{a.role}</span></span>, value: (a) => a.actor },
          { key: "a", header: "Action", cell: (a) => <code className="bg-paper px-1.5 py-0.5 text-[12px]">{a.action}</code>, value: (a) => a.action },
          { key: "e", header: "Entity", cell: (a) => <span className="tabular">{a.entity}</span>, value: (a) => a.entity },
          { key: "d", header: "Detail", cell: (a) => a.detail, value: (a) => a.detail },
          { key: "i", header: "IP", cell: (a) => <span className="text-muted tabular">{a.ip}</span>, value: (a) => a.ip },
        ]}
        filters={[{ key: "a", label: "Area", options: actions, match: (a, v) => a.action.startsWith(v + ".") }]}
      />
    </div>
  );
}
