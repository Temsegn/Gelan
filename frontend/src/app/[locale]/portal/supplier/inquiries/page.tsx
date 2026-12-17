"use client";

import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { Empty, PageHeader, Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const rows = db.cases.filter((c) => c.counterpartId === user.id && c.kind === "product-inquiry");
  return (
    <div>
      <PageHeader title="Buyer inquiries" description="Inquiries from buyers about your products. Reply in the conversation and mark them handled." />
      {rows.length ? <CaseTable cases={rows} viewer="counterpart" showOwner exportName="inquiries" /> : <Empty title="Nothing yet" />}
    </div>
  );
}
