"use client";

import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { useConfirm } from "@/components/app/kit";
import { Btn, DataTable, fmtDate, PageHeader, Skeleton, Status, TabBar } from "@/components/portal/ui";
import { canWith } from "@/lib/auth/access";
import { useSession } from "@/components/portal/session";
import { reviewProduct, useDB } from "@/lib/db/store";
import type { MarketProduct } from "@/mocks/data/portal";
import { useState } from "react";

export default function Page() {
  const db = useDB();
  const user = useSession();
  const [tab, setTab] = useState("pending");
  const confirm = useConfirm();
  if (!db) return <Skeleton />;
  const canApprove = canWith(db, user.role, "marketplace", "approve");
  const decide = async (p: MarketProduct, status: "approved" | "rejected") => {
    if (status === "rejected" && !(await confirm({ title: `Reject “${p.name}”?`, body: "The manufacturer is notified and can resubmit after changes.", confirmLabel: "Reject product" }))) return;
    reviewProduct(p.id, status, user);
    toast.success(status === "approved" ? "Product approved and published" : "Product rejected", { description: p.name });
  };
  const rows = db.products.filter((p) => p.status !== "draft" && (tab === "all" || p.status === tab));
  return (
    <div>
      <PageHeader title="Product approvals" description="Products submitted by manufacturers are reviewed before publication in the public marketplace." />
      <TabBar active={tab} onChange={setTab} tabs={["pending", "approved", "rejected", "all"].map((t) => ({ id: t, label: t[0].toUpperCase() + t.slice(1), count: db.products.filter((p) => p.status !== "draft" && (t === "all" || p.status === t)).length }))} />
      <DataTable<MarketProduct>
        key={tab}
        rows={rows}
        getRowId={(p) => p.id}
        exportName="products"
        canExport={canWith(db, user.role, "marketplace", "export")}
        bulkActions={
          canApprove && tab === "pending"
            ? [
                { label: "Approve", icon: Check, confirm: "Approve and publish the selected products?", run: (sel) => { sel.forEach((p) => reviewProduct(p.id, "approved", user)); toast.success(`${sel.length} products approved`); } },
                { label: "Reject", icon: X, danger: true, confirm: "Reject the selected products?", run: (sel) => { sel.forEach((p) => reviewProduct(p.id, "rejected", user)); toast.success(`${sel.length} products rejected`); } },
              ]
            : undefined
        }
        columns={[
          { key: "n", header: "Product", cell: (p) => <span><span className="block font-medium">{p.name}</span><span className="line-clamp-1 text-[12px] text-muted">{p.description}</span></span>, value: (p) => p.name },
          { key: "co", header: "Company", cell: (p) => p.company, value: (p) => p.company },
          { key: "cat", header: "Category", cell: (p) => p.category, value: (p) => p.category },
          { key: "m", header: "Market", cell: (p) => <span className="capitalize">{p.market}</span>, value: (p) => p.market },
          { key: "s", header: "Status", cell: (p) => <Status s={p.status} />, value: (p) => p.status },
          { key: "u", header: "Submitted", cell: (p) => fmtDate(p.updatedAt), value: (p) => p.updatedAt, sortable: true },
          {
            key: "a",
            header: "Decision",
            cell: (p) =>
              p.status === "pending" && canApprove ? (
                <span className="flex gap-2">
                  <Btn size="sm" onClick={() => decide(p, "approved")}>Approve</Btn>
                  <Btn size="sm" variant="danger" onClick={() => decide(p, "rejected")}>Reject</Btn>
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
