"use client";

import { Mail, Phone } from "lucide-react";
import { useState } from "react";
import { Drawer } from "@/components/app/kit";
import { useSession } from "@/components/portal/session";
import { DataTable, DL, Kpi, KpiGrid, PageHeader, Skeleton, Status } from "@/components/portal/ui";
import { canWith } from "@/lib/auth/access";
import { useDB } from "@/lib/db/store";
import { employees, leaveBalances } from "@/mocks/data/portal";

type Emp = (typeof employees)[number];

export default function Page() {
  const db = useDB();
  const me = useSession();
  const [sel, setSel] = useState<Emp | null>(null);
  if (!db) return <Skeleton />;
  const depts = Array.from(new Set(employees.map((e) => e.department))).sort();
  const onLeave = new Set(db.cases.filter((c) => c.kind === "leave" && c.status === "approved").map((c) => c.ownerId));
  const leaveFor = (id: string) => db.cases.filter((c) => c.kind === "leave" && c.ownerId === id);
  return (
    <div>
      <PageHeader title="Employees" description="Staff records and departments. Personal data is visible to HR only." />
      <KpiGrid cols={3}>
        <Kpi label="Employees" value={employees.length} />
        <Kpi label="Departments" value={depts.length} />
        <Kpi label="With approved leave" value={onLeave.size} />
      </KpiGrid>
      <div className="mt-5">
        <DataTable<Emp>
          rows={employees}
          getRowId={(e) => e.id}
          exportName="employees"
          canExport={canWith(db, me.role, "hr", "export")}
          searchPlaceholder="Search name, title or email"
          onRowClick={setSel}
          defaultSort={{ key: "n", dir: 1 }}
          columns={[
            { key: "n", header: "Name", cell: (e) => <span className="font-medium">{e.name}</span>, value: (e) => e.name, sortable: true },
            { key: "t", header: "Title", cell: (e) => e.title, value: (e) => e.title, sortable: true },
            { key: "d", header: "Department", cell: (e) => e.department, value: (e) => e.department, sortable: true },
            { key: "l", header: "Location", cell: (e) => <span className="text-muted">{e.location}</span>, value: (e) => e.location },
            { key: "e", header: "Email", hidden: true, cell: (e) => e.email, value: (e) => e.email },
            { key: "p", header: "Phone", cell: (e) => <span className="num text-muted">{e.phone}</span>, value: (e) => e.phone },
          ]}
          filters={[{ key: "d", label: "Department", options: depts, match: (e, v) => e.department === v }]}
        />
      </div>
      <Drawer open={!!sel} onOpenChange={(o) => !o && setSel(null)} title={sel?.name} description={sel && `${sel.title} · ${sel.department}`}>
        {sel && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2 text-[13px]">
              <a href={`mailto:${sel.email}`} className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-rule-strong px-2.5 hover:bg-paper">
                <Mail className="size-3.5" /> {sel.email}
              </a>
              <a href={`tel:${sel.phone.replace(/\s/g, "")}`} className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-rule-strong px-2.5 hover:bg-paper">
                <Phone className="size-3.5" /> {sel.phone}
              </a>
            </div>
            <DL
              items={[
                { label: "Department", value: sel.department },
                { label: "Location", value: sel.location },
                { label: "Annual leave entitlement", value: `${leaveBalances.annual.total} days` },
                { label: "Sick leave entitlement", value: `${leaveBalances.sick.total} days` },
              ]}
            />
            <section>
              <h3 className="text-[13.5px] font-semibold">Leave history</h3>
              {leaveFor(sel.id).length ? (
                <ul className="mt-2 divide-y divide-rule rounded-[5px] border border-rule">
                  {leaveFor(sel.id).map((c) => (
                    <li key={c.ref} className="flex items-center justify-between gap-3 px-3 py-2 text-[13px]">
                      <span>
                        <span className="block">{c.title}</span>
                        <span className="num text-[12px] text-muted">{c.ref}</span>
                      </span>
                      <Status s={c.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] text-muted">No leave requests on record.</p>
              )}
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
}
