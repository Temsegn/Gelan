"use client";

import { useSession } from "@/components/portal/session";
import { BtnLink, DataTable, fmtDate, PageHeader, Skeleton, Status } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";
import type { MarketProduct } from "@/mocks/data/portal";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const rows = db.products.filter((p) => p.supplierId === user.id);
  return (
    <div>
      <PageHeader title="My products" description="Products are published to the public marketplace after administrative approval." actions={<BtnLink href="/portal/supplier/products/new">Add product</BtnLink>} />
      <DataTable<MarketProduct>
        rows={rows}
        rowHref={(p) => `/portal/supplier/products/${p.id}`}
        exportName="my-products"
        columns={[
          { key: "name", header: "Product", cell: (p) => p.name, value: (p) => p.name },
          { key: "cat", header: "Category", cell: (p) => p.category, value: (p) => p.category },
          { key: "market", header: "Market", cell: (p) => <span className="capitalize">{p.market}</span>, value: (p) => p.market },
          { key: "status", header: "Approval", cell: (p) => <Status s={p.status} />, value: (p) => p.status },
          { key: "upd", header: "Updated", cell: (p) => fmtDate(p.updatedAt), value: (p) => p.updatedAt, sortable: true },
        ]}
        filters={[{ key: "status", label: "Approval", options: ["draft", "pending", "approved", "rejected"], match: (p, v) => p.status === v }]}
      />
    </div>
  );
}
