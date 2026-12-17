"use client";

import { ExternalLink } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Drawer } from "@/components/app/kit";
import { QueueList } from "@/components/dashboard/widgets";
import { useSession } from "@/components/portal/session";
import { BtnLink, DataTable, DL, Kpi, KpiGrid, PageHeader, Skeleton } from "@/components/portal/ui";
import { canWith, caseVisible } from "@/lib/auth/access";
import { isClosed } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { tenants } from "@/mocks/data/content";
import { employmentByTenant } from "@/mocks/data/portal";
import { getSector } from "@/mocks/data/sectors";
import type { Tenant } from "@/types";

function Inner() {
  const db = useDB();
  const me = useSession();
  const q = useSearchParams().get("q") ?? "";
  const [sel, setSel] = useState<Tenant | null>(null);
  if (!db) return <Skeleton />;
  const casesFor = (t: Tenant) => db.cases.filter((c) => c.ownerOrg === t.name && caseVisible(db, me.role, c));
  const openFor = (t: Tenant) => casesFor(t).filter((c) => !isClosed(c)).length;
  const jobs = (t: Tenant) => employmentByTenant.find((e) => e.company === t.name)?.employees ?? 0;
  return (
    <div>
      <PageHeader title="Tenants" description="Companies operating in the park, their facilities and open requests." />
      <KpiGrid cols={3}>
        <Kpi label="Registered tenants" value={tenants.length} />
        <Kpi label="With open requests" value={tenants.filter((t) => openFor(t) > 0).length} />
        <Kpi label="Employment" value={employmentByTenant.reduce((s, e) => s + e.employees, 0).toLocaleString()} />
      </KpiGrid>
      <div className="mt-5">
        <DataTable<Tenant>
          rows={tenants}
          getRowId={(t) => t.slug}
          exportName="tenants"
          canExport={canWith(db, me.role, "tenant-services", "export")}
          initialQuery={q}
          searchPlaceholder="Search company or shed"
          onRowClick={setSel}
          columns={[
            { key: "n", header: "Company", cell: (t) => <span className="font-medium">{t.name}</span>, value: (t) => t.name, sortable: true },
            { key: "s", header: "Sector", cell: (t) => getSector(t.sector)?.name.en, value: (t) => getSector(t.sector)?.name.en ?? "", sortable: true },
            { key: "sh", header: "Shed", cell: (t) => <span className="num">{t.shedCode}</span>, value: (t) => t.shedCode ?? "", sortable: true },
            { key: "si", header: "Since", cell: (t) => <span className="num">{t.since}</span>, value: (t) => t.since, sortable: true },
            { key: "e", header: "Employees", align: "right", cell: (t) => jobs(t), value: (t) => jobs(t), sortable: true },
            { key: "o", header: "Open requests", align: "right", cell: (t) => openFor(t), value: (t) => openFor(t), sortable: true },
          ]}
          filters={[{ key: "s", label: "Sector", options: Array.from(new Set(tenants.map((t) => t.sector))), match: (t, v) => t.sector === v }]}
        />
      </div>
      <Drawer
        open={!!sel}
        onOpenChange={(o) => !o && setSel(null)}
        title={sel?.name}
        description={sel && getSector(sel.sector)?.name.en}
        footer={
          sel && (
            <BtnLink size="sm" variant="outline" href={`/tenants/${sel.slug}`}>
              <ExternalLink className="size-3.5" /> Public profile
            </BtnLink>
          )
        }
      >
        {sel && (
          <div className="space-y-6">
            <DL
              items={[
                { label: "Shed", value: sel.shedCode },
                { label: "Operating since", value: sel.since },
                { label: "Employees", value: jobs(sel).toLocaleString() },
                { label: "Open requests", value: openFor(sel) },
              ]}
            />
            <section className="-mx-6">
              <h3 className="px-6 text-[13.5px] font-semibold">Requests</h3>
              <div className="mt-2 border-y border-rule">
                <QueueList cases={casesFor(sel)} showKind empty="No requests from this tenant." />
              </div>
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
