"use client";

import { toast } from "sonner";
import { Btn, PageHeader, Skeleton } from "@/components/portal/ui";
import { caseKinds, isClosed, type CaseKind } from "@/lib/cases";
import { useDB } from "@/lib/db/store";

const reports: { id: string; title: string; desc: string; kinds: CaseKind[] }[] = [
  { id: "investment", title: "Investment pipeline", desc: "Inquiries and applications by status, sector and country.", kinds: ["investment-inquiry", "investment-application"] },
  { id: "tenant", title: "Resident company service requests", desc: "Volumes, resolution times and open items by department.", kinds: ["utility-request", "maintenance-request", "service-request"] },
  { id: "complaints", title: "Complaints & helpdesk", desc: "Complaints and tickets with SLA compliance.", kinds: ["complaint", "ticket"] },
  { id: "marketplace", title: "Marketplace activity", desc: "Buyer inquiries and connection requests.", kinds: ["product-inquiry", "connection"] },
  { id: "hr", title: "Leave summary", desc: "Leave requests by department and status.", kinds: ["leave"] },
];

export default function Page() {
  const db = useDB();
  if (!db) return <Skeleton />;
  const download = (r: (typeof reports)[number]) => {
    const rows = db.cases.filter((c) => r.kinds.includes(c.kind));
    const head = ["Reference", "Type", "Subject", "From", "Status", "Priority", "Department", "Created", "Updated"];
    const csv = [head, ...rows.map((c) => [c.ref, caseKinds[c.kind].label, c.title, c.ownerOrg ?? c.ownerName, c.status, c.priority ?? "", c.department ?? "", c.createdAt, c.updatedAt])].map((x) => x.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${r.id}-report.csv`;
    a.click();
    toast.success(`${r.title} exported`);
  };
  return (
    <div>
      <PageHeader title="Reports & exports" description="Standard reports for management. Export to CSV for Excel, or print to PDF from the dashboard. Scheduled reports and BI integration are planned." />
      <ul className="divide-y divide-rule border border-rule bg-white">
        {reports.map((r) => {
          const rows = db.cases.filter((c) => r.kinds.includes(c.kind));
          return (
            <li key={r.id} className="grid items-center gap-4 px-5 py-5 md:grid-cols-[1fr_auto_auto]">
              <div>
                <p className="font-serif text-[19px] font-semibold">{r.title}</p>
                <p className="text-[14px] text-muted">{r.desc}</p>
              </div>
              <p className="text-[13px] text-muted tabular">{rows.length} records · {rows.filter((c) => !isClosed(c)).length} open</p>
              <Btn variant="outline" onClick={() => download(r)}>Export CSV</Btn>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
