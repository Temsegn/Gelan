"use client";

import { useState } from "react";
import { Drawer } from "@/components/app/kit";
import { useSession } from "@/components/portal/session";
import { DataTable, DL, fmtDateTime, PageHeader, Skeleton } from "@/components/portal/ui";
import { canWith } from "@/lib/auth/access";
import { roleLabels, type Role } from "@/lib/auth/roles";
import { useDB } from "@/lib/db/store";
import type { AuditEntry } from "@/mocks/data/portal";

const roleName = (r: string) => roleLabels[r as Role] ?? (r === "system" ? "System" : r);

export default function Page() {
  const db = useDB();
  const me = useSession();
  const [sel, setSel] = useState<AuditEntry | null>(null);
  if (!db) return <Skeleton />;
  const areas = Array.from(new Set(db.audit.map((a) => a.action.split(".")[0])));
  return (
    <div>
      <PageHeader title="Audit log" description="Append-only record of administrative and workflow actions. Entries cannot be edited or deleted." />
      <DataTable<AuditEntry>
        rows={db.audit}
        getRowId={(a) => a.id}
        pageSize={25}
        exportName="audit-log"
        canExport={canWith(db, me.role, "audit", "export")}
        searchPlaceholder="Search actor, entity or detail"
        dateRange={{ label: "Date", value: (a) => a.at }}
        defaultSort={{ key: "t", dir: -1 }}
        onRowClick={setSel}
        maxHeight={640}
        columns={[
          { key: "t", header: "Time", cell: (a) => <span className="num whitespace-nowrap">{fmtDateTime(a.at)}</span>, value: (a) => a.at, sortable: true },
          { key: "u", header: "Actor", cell: (a) => <span><span className="block font-medium">{a.actor}</span><span className="text-[12px] text-muted">{roleName(a.role)}</span></span>, value: (a) => a.actor, sortable: true },
          { key: "a", header: "Action", cell: (a) => <code className="rounded-[3px] bg-paper px-1.5 py-0.5 font-mono text-[12px]">{a.action}</code>, value: (a) => a.action },
          { key: "e", header: "Entity", cell: (a) => <span className="num">{a.entity}</span>, value: (a) => a.entity },
          { key: "d", header: "Detail", cell: (a) => <span className="line-clamp-1 text-muted">{a.detail}</span>, value: (a) => a.detail },
          { key: "i", header: "IP address", hidden: true, cell: (a) => <span className="num text-muted">{a.ip}</span>, value: (a) => a.ip },
        ]}
        filters={[
          { key: "a", label: "Area", options: areas, match: (a, v) => a.action.startsWith(v + ".") },
          { key: "r", label: "Role", options: Array.from(new Set(db.audit.map((a) => a.role))), match: (a, v) => a.role === v },
        ]}
      />
      <Drawer open={!!sel} onOpenChange={(o) => !o && setSel(null)} title={sel?.action} description={sel && fmtDateTime(sel.at)}>
        {sel && (
          <div className="space-y-5">
            <DL
              cols={1}
              items={[
                { label: "Actor", value: `${sel.actor} · ${roleName(sel.role)}` },
                { label: "Entity", value: sel.entity },
                { label: "Source IP", value: sel.ip },
                { label: "Entry ID", value: sel.id },
              ]}
            />
            <section>
              <h3 className="text-[13px] font-semibold">Change</h3>
              <pre className="mt-2 whitespace-pre-wrap rounded-[5px] border border-rule bg-[#fafbfa] p-3 font-mono text-[12px] leading-relaxed">{sel.detail}</pre>
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
}
