"use client";

import { Link } from "@/i18n/navigation";
import { DataTable, PageHeader, Skeleton } from "@/components/portal/ui";
import { isClosed } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { tenants } from "@/mocks/data/content";
import { getSector } from "@/mocks/data/sectors";
import type { Tenant } from "@/types";

export default function Page() {
  const db = useDB();
  if (!db) return <Skeleton />;
  const openFor = (t: Tenant) => db.cases.filter((c) => c.ownerOrg === t.name && !isClosed(c)).length;
  return (
    <div>
      <PageHeader title="Tenants" description="Companies operating in the park, their facilities and open requests." />
      <DataTable<Tenant>
        rows={tenants}
        exportName="tenants"
        columns={[
          { key: "n", header: "Company", cell: (t) => <Link href={`/tenants/${t.slug}`} className="font-medium hover:text-primary">{t.name}</Link>, value: (t) => t.name, sortable: true },
          { key: "s", header: "Sector", cell: (t) => getSector(t.sector)?.name.en, value: (t) => getSector(t.sector)?.name.en ?? "" },
          { key: "sh", header: "Shed", cell: (t) => <span className="tabular">{t.shedCode}</span>, value: (t) => t.shedCode ?? "" },
          { key: "si", header: "Since", cell: (t) => t.since, value: (t) => t.since, sortable: true },
          { key: "e", header: "Employees", cell: (t) => t.employeesBand, value: (t) => t.employeesBand ?? "" },
          { key: "o", header: "Open requests", cell: (t) => <span className="tabular">{openFor(t)}</span>, value: (t) => openFor(t), sortable: true },
        ]}
      />
    </div>
  );
}
