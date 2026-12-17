"use client";

import { Link } from "@/i18n/navigation";
import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { BtnLink, Empty, fmtDate, PageHeader, Panel, Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const all = db.cases.filter((c) => c.ownerId === user.id && c.kind === "investment-application");
  const drafts = all.filter((c) => c.status === "draft");
  const submitted = all.filter((c) => c.status !== "draft");
  return (
    <div>
      <PageHeader title="Investment applications" description="Formal applications for factory sheds or land, with status tracking and document requests." actions={<BtnLink href="/portal/investor/applications/new">Start application</BtnLink>} />
      {drafts.length > 0 && (
        <Panel title="Drafts" className="mb-6">
          <ul className="divide-y divide-rule">
            {drafts.map((d) => (
              <li key={d.ref} className="flex items-center justify-between gap-4 py-3">
                <span>
                  <span className="block text-[14px] font-medium">{d.title}</span>
                  <span className="text-[12px] text-muted">Last saved {fmtDate(d.updatedAt)}</span>
                </span>
                <Link href={`/portal/investor/applications/new?draft=${d.ref}`} className="text-[14px] font-medium text-primary hover:underline">Continue →</Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {submitted.length ? <CaseTable cases={submitted} viewer="owner" /> : <Empty title="No submitted applications" action={<BtnLink href="/portal/investor/applications/new">Start application</BtnLink>} />}
    </div>
  );
}
