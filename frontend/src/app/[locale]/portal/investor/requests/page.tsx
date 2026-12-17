"use client";

import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { BtnLink, Empty, PageHeader, Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const rows = db.cases.filter((c) => c.ownerId === user.id && !["investment-application", "investment-inquiry"].includes(c.kind));
  return (
    <div>
      <PageHeader title="Service requests" description="Facilitation, licensing, registration and other one-stop services." actions={<BtnLink href="/portal/investor/requests/new">New request</BtnLink>} />
      {rows.length ? <CaseTable cases={rows} viewer="owner" showKind /> : <Empty title="No service requests" body="Request support with business registration, licensing, permits and more." action={<BtnLink href="/portal/investor/requests/new">New request</BtnLink>} />}
    </div>
  );
}
