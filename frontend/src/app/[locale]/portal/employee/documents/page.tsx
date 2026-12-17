"use client";

import { toast } from "sonner";
import { Btn, DataTable, fmtDate, PageHeader } from "@/components/portal/ui";
import { internalDocuments } from "@/mocks/data/portal";

type D = (typeof internalDocuments)[number];

export default function Page() {
  return (
    <div>
      <PageHeader title="Internal documents" description="Policies, procedures, forms and plans. Access is logged." />
      <DataTable<D>
        rows={internalDocuments}
        exportName="internal-documents"
        columns={[
          { key: "t", header: "Document", cell: (d) => d.title, value: (d) => d.title },
          { key: "c", header: "Category", cell: (d) => d.category, value: (d) => d.category },
          { key: "ty", header: "Type", cell: (d) => `${d.type} · ${d.sizeKb} KB`, value: (d) => d.type },
          { key: "at", header: "Updated", cell: (d) => fmtDate(d.at), value: (d) => d.at, sortable: true },
          { key: "dl", header: "", cell: (d) => <Btn size="sm" variant="outline" onClick={() => toast(`Downloading ${d.title}`)}>Download</Btn> },
        ]}
        filters={[{ key: "c", label: "Category", options: Array.from(new Set(internalDocuments.map((d) => d.category))), match: (d, v) => d.category === v }]}
      />
    </div>
  );
}
