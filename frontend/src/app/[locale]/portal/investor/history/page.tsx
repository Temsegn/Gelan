"use client";

import { Link } from "@/i18n/navigation";
import { kindLabel } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { Empty, fmtDateTime, PageHeader, Skeleton, Status } from "@/components/portal/ui";
import { caseHref, useDB } from "@/lib/db/store";

export default function Page() {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const events = db.cases
    .filter((c) => c.ownerId === user.id && (c.kind === "investment-application" || c.kind === "investment-inquiry"))
    .flatMap((c) => c.history.map((h) => ({ c, h })))
    .sort((a, b) => b.h.at.localeCompare(a.h.at));
  return (
    <div>
      <PageHeader title="Application history" description="Every status change across your inquiries and applications." />
      {events.length === 0 ? (
        <Empty title="No history yet" />
      ) : (
        <ol className="border-l border-rule-strong pl-6">
          {events.map(({ c, h }, i) => (
            <li key={i} className="relative pb-6">
              <span aria-hidden className="absolute -left-[29px] top-1.5 size-2.5 border-2 border-primary bg-white" />
              <p className="text-[12px] text-muted">{fmtDateTime(h.at)} · {h.by}</p>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-[15px]">
                <Link href={caseHref(c, "owner")} className="font-medium hover:text-primary">{c.title}</Link>
                <Status s={h.status} />
              </p>
              <p className="text-[12px] text-subtle tabular">{c.ref} · {kindLabel(c.kind)}</p>
              {h.note && <p className="mt-1.5 text-[14px] text-ink-soft">{h.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
