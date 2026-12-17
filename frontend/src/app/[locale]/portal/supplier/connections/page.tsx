"use client";

import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { Empty, PageHeader, Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const rows = db.cases.filter((c) => c.counterpartId === user.id && c.kind === "connection");
  return (
    <div>
      <PageHeader title="Business connection requests" description="Partnership, supply and distribution requests from other businesses." />
      {rows.length ? <CaseTable cases={rows} viewer="counterpart" showOwner exportName="connections" /> : <Empty title="Nothing yet" />}
    </div>
  );
}
