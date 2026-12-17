"use client";

import { caseVisible } from "@/lib/auth/access";
import { useSession } from "@/components/portal/session";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { CaseTable, SlaTag } from "@/components/portal/cases";
import { BtnLink, Kpi, KpiGrid, PageHeader, PriorityTag, Skeleton } from "@/components/portal/ui";
import { getUser } from "@/lib/auth/roles";
import { caseKinds, helpdeskKinds, isClosed, slaState, statusLabel } from "@/lib/cases";
import { caseHref, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";

export default function Page() {
  const db = useDB();
  const user = useSession();
  const [view, setView] = useState<"list" | "board">("board");
  if (!db) return <Skeleton />;
  const rows = db.cases.filter((c) => helpdeskKinds.includes(c.kind) && caseVisible(db, user.role, c));
  const open = rows.filter((c) => !isClosed(c));
  const cols = caseKinds.ticket.statuses;
  return (
    <div>
      <PageHeader
        title="Helpdesk"
        description="Inquiries and complaints from all channels, categorised and routed to departments."
        actions={
          <>
            <div role="group" aria-label="View" className="flex border border-rule-strong text-[13px]">
              {(["board", "list"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("h-10 px-4 capitalize", view === v ? "bg-ink text-white" : "bg-white")}>
                  {v}
                </button>
              ))}
            </div>
            <BtnLink href="/admin/helpdesk/reports" variant="outline">Performance report</BtnLink>
          </>
        }
      />
      <KpiGrid>
        <Kpi label="Open tickets" value={open.length} />
        <Kpi label="Unassigned" value={open.filter((c) => !c.assigneeId).length} tone="warning" />
        <Kpi label="Urgent / high" value={open.filter((c) => c.priority === "urgent" || c.priority === "high").length} tone="danger" />
        <Kpi label="SLA breached" value={open.filter((c) => slaState(c) === "breached").length} tone="danger" />
      </KpiGrid>
      <div className="mt-6">
        {view === "list" ? (
          <CaseTable cases={rows} viewer="staff" showOwner showKind showAssignee exportName="tickets" extraFilters={[{ key: "cat", label: "Category", options: Array.from(new Set(rows.map((r) => r.category ?? ""))).filter(Boolean), match: (c, v) => c.category === v }]} />
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {cols.map((s) => {
              const list = rows.filter((c) => (c.kind === "complaint" ? ({ received: "open", investigating: "in-progress" } as Record<string, string>)[c.status] ?? c.status : c.status) === s);
              return (
                <section key={s} className="w-[280px] shrink-0 border border-rule bg-white">
                  <header className="flex items-center justify-between border-b border-rule px-4 py-2.5">
                    <h2 className="font-sans text-[13px] font-semibold">{statusLabel(s)}</h2>
                    <span className="text-[12px] text-muted tabular">{list.length}</span>
                  </header>
                  <ul className="max-h-[640px] space-y-2 overflow-y-auto p-2">
                    {list.map((c) => (
                      <li key={c.ref}>
                        <Link href={caseHref(c, "staff")} className="block border border-rule bg-white p-3 hover:border-ink">
                          <p className="flex items-center justify-between text-[11px] text-subtle tabular">
                            {c.ref} <PriorityTag p={c.priority} />
                          </p>
                          <p className="mt-1 text-[14px] font-medium leading-snug">{c.title}</p>
                          <p className="mt-1 text-[12px] text-muted">{c.category} · {c.ownerOrg ?? c.ownerName}</p>
                          <p className="mt-2 flex items-center justify-between text-[12px]">
                            <span className="text-muted">{getUser(c.assigneeId ?? "")?.name ?? "Unassigned"}</span>
                            {!isClosed(c) && <SlaTag c={c} />}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
