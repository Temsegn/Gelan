"use client";

import { Btn, DataTable, fmtDate, PageHeader, Skeleton, Status, TabBar } from "@/components/portal/ui";
import { useSession } from "@/components/portal/session";
import { reviewProduct, useDB } from "@/lib/db/store";
import type { MarketProduct } from "@/mocks/data/portal";
import { useState } from "react";

export default function Page() {
  const db = useDB();
  const user = useSession();
  const [tab, setTab] = useState("pending");
  if (!db) return <Skeleton />;
  const rows = db.products.filter((p) => p.status !== "draft" && (tab === "all" || p.status === tab));
  return (
    <div>
      <PageHeader title="Product approvals" description="Products submitted by manufacturers are reviewed before publication in the public marketplace." />
      <TabBar active={tab} onChange={setTab} tabs={["pending", "approved", "rejected", "all"].map((t) => ({ id: t, label: t[0].toUpperCase() + t.slice(1), count: db.products.filter((p) => p.status !== "draft" && (t === "all" || p.status === t)).length }))} />
      <DataTable<MarketProduct>
        key={tab}
        rows={rows}
        exportName="products"
        columns={[
          { key: "n", header: "Product", cell: (p) => <span><span className="block font-medium">{p.name}</span><span className="text-[12px] text-muted">{p.description}</span></span>, value: (p) => p.name },
          { key: "co", header: "Company", cell: (p) => p.company, value: (p) => p.company },
          { key: "cat", header: "Category", cell: (p) => p.category, value: (p) => p.category },
          { key: "m", header: "Market", cell: (p) => <span className="capitalize">{p.market}</span>, value: (p) => p.market },
          { key: "s", header: "Status", cell: (p) => <Status s={p.status} />, value: (p) => p.status },
          { key: "u", header: "Submitted", cell: (p) => fmtDate(p.updatedAt), value: (p) => p.updatedAt, sortable: true },
          {
            key: "a",
            header: "Decision",
            cell: (p) =>
              p.status === "pending" ? (
                <span className="flex gap-2">
                  <Btn size="sm" onClick={() => reviewProduct(p.id, "approved", user)}>Approve</Btn>
                  <Btn size="sm" variant="danger" onClick={() => reviewProduct(p.id, "rejected", user)}>Reject</Btn>
                </span>
              ) : (
                <span className="text-[12px] text-muted">—</span>
              ),
          },
        ]}
      />
    </div>
  );
}
