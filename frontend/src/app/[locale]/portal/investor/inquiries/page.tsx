"use client";

import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { BtnLink, Empty, PageHeader, Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const rows = db.cases.filter((c) => c.ownerId === user.id && c.kind === "investment-inquiry");
  return (
    <div>
      <PageHeader title="Investment inquiries" description="Questions to the investment office about space, sectors and procedures." actions={<BtnLink href="/portal/investor/inquiries/new">New inquiry</BtnLink>} />
      {rows.length ? <CaseTable cases={rows} viewer="owner" /> : <Empty title="No inquiries yet" action={<BtnLink href="/portal/investor/inquiries/new">Submit an inquiry</BtnLink>} />}
    </div>
  );
}
