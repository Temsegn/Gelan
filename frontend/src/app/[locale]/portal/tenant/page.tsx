"use client";

import { Link } from "@/i18n/navigation";
import { CaseMiniList } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { BtnLink, DL, fmtDate, fmtETB, Kpi, KpiGrid, PageHeader, Panel, Skeleton } from "@/components/portal/ui";
import { isClosed } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { news, tenants } from "@/mocks/data/content";
import { invoices } from "@/mocks/data/portal";
import { sheds } from "@/mocks/data/sheds";

export default function TenantOverview() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const tenant = tenants.find((t) => t.id === user.tenantId);
  const shed = sheds.find((s) => s.code === tenant?.shedCode);
  const mine = db.cases.filter((c) => c.ownerId === user.id);
  const open = mine.filter((c) => !isClosed(c));
  const unpaid = invoices.filter((i) => i.status === "unpaid");
  const notices = news.filter((n) => n.kind === "announcement").slice(0, 3);

  return (
    <div>
      <PageHeader title={tenant?.name ?? user.org ?? "Resident company"} description={`Shed ${tenant?.shedCode ?? "—"} · Resident since ${tenant?.since ?? "—"}`} actions={<BtnLink href="/portal/tenant/requests/new">New request</BtnLink>} />
      <KpiGrid>
        <Kpi label="Open requests" value={open.length} href="/portal/tenant/requests" />
        <Kpi label="In progress" value={open.filter((c) => c.status === "in-progress").length} />
        <Kpi label="Resolved (all time)" value={mine.length - open.length} tone="success" />
        <Kpi label="Outstanding balance" value={<span className="text-[24px]">{fmtETB(unpaid.reduce((s, i) => s + i.amount, 0))}</span>} sub={`${unpaid.length} unpaid invoices`} href="/portal/tenant/billing" />
      </KpiGrid>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Panel title="Open requests" actions={<Link href="/portal/tenant/requests" className="text-[13px] text-primary hover:underline">All requests →</Link>}>
            <CaseMiniList cases={open.slice(0, 6)} viewer="owner" empty="No open requests." />
          </Panel>
          <Panel title="Quick requests">
            <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
              {[["Utility service", "utility-request", "Power, water, telecom"], ["Maintenance", "maintenance-request", "Repairs to building and infrastructure"], ["Facilitation", "service-request", "Permits, customs, access cards"], ["Complaint", "complaint", "Formal complaint"]].map(([l, k, d]) => (
                <Link key={k} href={`/portal/tenant/requests/new?kind=${k}`} className="bg-white p-4 hover:bg-paper">
                  <span className="block text-[14px] font-semibold">{l} →</span>
                  <span className="text-[13px] text-muted">{d}</span>
                </Link>
              ))}
            </div>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="My facility" actions={<Link href="/portal/tenant/facility" className="text-[13px] text-primary hover:underline">Details →</Link>}>
            {shed ? (
              <DL cols={1} items={[{ label: "Shed", value: `${shed.code} · ${shed.zone} zone · Phase ${shed.phase}` }, { label: "Floor area", value: `${shed.areaSqm.toLocaleString()} m²` }, { label: "Power allocation", value: `${shed.powerKva} kVA` }]} />
            ) : (
              <p className="text-[14px] text-muted">No facility on record.</p>
            )}
          </Panel>
          <Panel title="Announcements" actions={<Link href="/portal/tenant/announcements" className="text-[13px] text-primary hover:underline">All →</Link>}>
            <ul className="divide-y divide-rule">
              {notices.map((n) => (
                <li key={n.id} className="py-3">
                  <p className="text-[12px] text-muted">{fmtDate(n.date)} · {n.category}</p>
                  <p className="text-[14px] font-medium">{n.title.en}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
