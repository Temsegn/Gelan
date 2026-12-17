"use client";

import { DataTable, fmtDate, PageHeader } from "@/components/portal/ui";
import { adminNotices } from "@/mocks/data/portal";

type N = (typeof adminNotices)[number];

export default function Page() {
  return (
    <div>
      <PageHeader title="Administrative notices" description="Formal circulars from the General Manager's office." />
      <DataTable<N>
        rows={adminNotices}
        columns={[
          { key: "ref", header: "Reference", cell: (n) => <span className="tabular">{n.ref}</span>, value: (n) => n.ref },
          { key: "title", header: "Subject", cell: (n) => n.title, value: (n) => n.title },
          { key: "at", header: "Issued", cell: (n) => fmtDate(n.at), value: (n) => n.at, sortable: true },
        ]}
      />
    </div>
  );
}
