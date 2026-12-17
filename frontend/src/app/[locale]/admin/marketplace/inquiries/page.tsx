"use client";

import { CaseTable } from "@/components/portal/cases";
import { PageHeader, Skeleton } from "@/components/portal/ui";
import { marketplaceKinds } from "@/lib/cases";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  if (!db) return <Skeleton />;
  return (
    <div>
      <PageHeader title="Marketplace inquiries & connections" description="Oversight of buyer inquiries and business connection requests between companies." />
      <CaseTable cases={db.cases.filter((c) => marketplaceKinds.includes(c.kind))} viewer="staff" showOwner showKind exportName="marketplace-inquiries" />
    </div>
  );
}
