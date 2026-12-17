"use client";

import { DataTable, PageHeader } from "@/components/portal/ui";
import { employees } from "@/mocks/data/portal";

type E = (typeof employees)[number];

export default function Page() {
  const depts = Array.from(new Set(employees.map((e) => e.department))).sort();
  return (
    <div>
      <PageHeader title="Staff directory" description={`${employees.length} staff · contact details for internal use only`} />
      <DataTable<E>
        rows={employees}
        pageSize={20}
        exportName="staff-directory"
        searchPlaceholder="Search name, title or department"
        columns={[
          {
            key: "name",
            header: "Name",
            cell: (e) => (
              <span className="flex items-center gap-3">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center bg-paper text-[12px] font-semibold">{e.name.split(" ").map((p) => p[0]).join("")}</span>
                <span>
                  <span className="block font-medium">{e.name}</span>
                  <span className="text-[12px] text-muted">{e.title}</span>
                </span>
              </span>
            ),
            value: (e) => `${e.name} ${e.title}`,
            sortable: true,
          },
          { key: "dept", header: "Department", cell: (e) => e.department, value: (e) => e.department, sortable: true },
          { key: "email", header: "Email", cell: (e) => <a href={`mailto:${e.email}`} className="text-primary hover:underline">{e.email}</a>, value: (e) => e.email },
          { key: "phone", header: "Phone", cell: (e) => <span className="tabular">{e.phone}</span>, value: (e) => e.phone },
          { key: "loc", header: "Location", cell: (e) => e.location, value: (e) => e.location },
        ]}
        filters={[{ key: "dept", label: "Department", options: depts, match: (e, v) => e.department === v }]}
      />
    </div>
  );
}
