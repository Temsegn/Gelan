"use client";

import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { BtnLink, PageHeader, Skeleton, TabBar } from "@/components/portal/ui";
import { isClosed } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { useState } from "react";

export default function Page() {
  const db = useDB();
  const user = useSession();
  const [tab, setTab] = useState("open");
  if (!db) return <Skeleton />;
  const mine = db.cases.filter((c) => c.ownerId === user.id && c.kind !== "profile-update");
  const rows = tab === "open" ? mine.filter((c) => !isClosed(c)) : tab === "closed" ? mine.filter(isClosed) : mine;
  return (
    <div>
      <PageHeader title="Service requests" description="Utility, maintenance, facilitation requests and complaints — tracked to resolution." actions={<BtnLink href="/portal/tenant/requests/new">New request</BtnLink>} />
      <TabBar active={tab} onChange={setTab} tabs={[{ id: "open", label: "Open", count: mine.filter((c) => !isClosed(c)).length }, { id: "closed", label: "Resolved & closed", count: mine.filter(isClosed).length }, { id: "all", label: "All", count: mine.length }]} />
      <CaseTable cases={rows} viewer="owner" showKind exportName="my-requests" />
    </div>
  );
}
