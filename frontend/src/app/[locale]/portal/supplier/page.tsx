"use client";

import { Link } from "@/i18n/navigation";
import { CaseMiniList } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { BtnLink, Kpi, KpiGrid, PageHeader, Panel, Skeleton, Status } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function SupplierOverview() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const products = db.products.filter((p) => p.supplierId === user.id);
  const received = db.cases.filter((c) => c.counterpartId === user.id);
  const inquiries = received.filter((c) => c.kind === "product-inquiry");
  const conns = received.filter((c) => c.kind === "connection");
  return (
    <div>
      <PageHeader title={user.org ?? "Supplier"} description="B2B Marketplace — manage your catalogue and respond to buyers." actions={<BtnLink href="/portal/supplier/products/new">Add product</BtnLink>} />
      <KpiGrid>
        <Kpi label="Published products" value={products.filter((p) => p.status === "approved").length} href="/portal/supplier/products" />
        <Kpi label="Awaiting approval" value={products.filter((p) => p.status === "pending").length} tone="warning" />
        <Kpi label="New inquiries" value={inquiries.filter((c) => c.status === "new").length} tone={inquiries.some((c) => c.status === "new") ? "danger" : undefined} href="/portal/supplier/inquiries" />
        <Kpi label="Connection requests" value={conns.filter((c) => c.status === "pending").length} href="/portal/supplier/connections" />
      </KpiGrid>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel title="Latest buyer inquiries" actions={<Link href="/portal/supplier/inquiries" className="text-[13px] text-primary hover:underline">All →</Link>}>
          <CaseMiniList cases={inquiries.slice(0, 5)} viewer="counterpart" empty="No inquiries yet." />
        </Panel>
        <Panel title="Catalogue" actions={<Link href="/portal/supplier/products" className="text-[13px] text-primary hover:underline">Manage →</Link>}>
          <ul className="divide-y divide-rule">
            {products.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                <Link href={`/portal/supplier/products/${p.id}`} className="text-[14px] font-medium hover:text-primary">{p.name}</Link>
                <Status s={p.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
