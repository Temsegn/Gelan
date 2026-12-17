"use client";

import { useSession } from "@/components/portal/session";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CaseTable } from "@/components/portal/cases";
import { Kpi, KpiGrid, PageHeader, Skeleton } from "@/components/portal/ui";
import { isClosed, slaState, type CaseKind } from "@/lib/cases";
import { caseVisible } from "@/lib/auth/access";
import { useDB } from "@/lib/db/store";

const kinds: CaseKind[] = ["investment-inquiry", "investment-application"];

function Inner() {
  const db = useDB();
  const user = useSession();
  const kind = useSearchParams().get("kind") as CaseKind | null;
  if (!db) return <Skeleton />;
  const scope = kind ? [kind] : kinds;
  const rows = db.cases.filter((c) => scope.includes(c.kind) && c.status !== "draft" && caseVisible(db, user.role, c));
  const open = rows.filter((c) => !isClosed(c));
  return (
    <div>
      <PageHeader title={kind === "profile-update" ? "Tenant profile approvals" : kind === "investment-inquiry" ? "Investment inquiries" : kind === "investment-application" ? "Investment applications" : "Investment queue"} description="Review inquiries and applications, request documents, evaluate and allocate facilities." />
      <KpiGrid>
        <Kpi label="Open" value={open.length} />
        <Kpi label="Unassigned" value={open.filter((c) => !c.assigneeId).length} tone={open.some((c) => !c.assigneeId) ? "warning" : undefined} />
        <Kpi label="SLA breached" value={open.filter((c) => slaState(c) === "breached").length} tone="danger" />
        <Kpi label="Closed" value={rows.length - open.length} tone="success" />
      </KpiGrid>
      <div className="mt-6">
        <CaseTable key={kind ?? "all"} cases={rows} viewer="staff" showOwner showKind={!kind} showAssignee exportName="investment" />
      </div>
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
