"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { useDB } from "@/lib/db/store";
import { caseKinds } from "@/lib/cases";
import { Status, Timeline, fmtDateTime } from "@/components/portal/ui";

/** Public lookup of any case by reference + email (inquiries, tickets, complaints). */
export function TrackLookup({ compact }: { compact?: boolean }) {
  const sp = useSearchParams();
  const db = useDB();
  const [ref, setRef] = useState(sp.get("ref") ?? "");
  const [email, setEmail] = useState(sp.get("email") ?? "");
  const [query, setQuery] = useState<{ ref: string; email: string } | null>(sp.get("ref") ? { ref: sp.get("ref")!, email: sp.get("email") ?? "" } : null);

  const found = query && db ? db.cases.find((c) => c.ref.toLowerCase() === query.ref.trim().toLowerCase() && c.ownerEmail.toLowerCase() === query.email.trim().toLowerCase()) : undefined;
  const examples = db?.cases.filter((c) => c.ownerId.startsWith("public:") || c.kind === "ticket").slice(0, 3) ?? [];
  const inp = "h-11 w-full border border-rule bg-white px-3 text-[15px] focus:border-ink focus:outline-none";

  return (
    <div className={compact ? "" : "mx-auto max-w-[760px]"}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery({ ref, email });
        }}
        className="grid gap-4 border border-rule bg-white p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <label className="grid gap-1.5 text-[13px] font-medium">
          Reference number
          <input className={inp} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. INQ-2026-48213" required />
        </label>
        <label className="grid gap-1.5 text-[13px] font-medium">
          Email used
          <input className={inp} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" required />
        </label>
        <button className="h-11 bg-ink px-6 text-[14px] font-medium text-white hover:bg-primary">Track</button>
      </form>

      {query && db && !found && (
        <div className="mt-8 border-l-2 border-danger bg-paper px-5 py-4 text-[15px]">
          No record matches <strong>{query.ref}</strong> with that email address. Check both values, or <Link href="/helpdesk" className="text-primary underline">contact the helpdesk</Link>.
        </div>
      )}

      {found && (
        <article className="mt-10 border border-rule bg-white">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-rule p-6">
            <div>
              <p className="eyebrow">{caseKinds[found.kind].label} · {found.ref}</p>
              <h2 className="mt-2 text-[clamp(19px,1.8vw,24px)]">{found.title}</h2>
              <p className="mt-1 text-[14px] text-muted">Submitted {fmtDateTime(found.createdAt)} · Last update {fmtDateTime(found.updatedAt)}</p>
            </div>
            <Status s={found.status} />
          </header>
          <div className="grid gap-8 p-6 md:grid-cols-2">
            <div>
              <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">Progress</p>
              <Timeline history={found.history} statuses={caseKinds[found.kind].statuses.filter((s) => !["draft", "cancelled", "rejected", "declined"].includes(s))} />
            </div>
            <div>
              <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">Responses</p>
              {found.messages.filter((m) => !m.internal).length === 0 ? (
                <p className="text-[14px] text-muted">No responses yet. You will be notified by email.</p>
              ) : (
                <ul className="space-y-4">
                  {found.messages
                    .filter((m) => !m.internal)
                    .map((m) => (
                      <li key={m.id} className="border-l-2 border-rule pl-4">
                        <p className="text-[12px] text-muted">{m.byName} · {fmtDateTime(m.at)}</p>
                        <p className="mt-1 text-[14px]">{m.body}</p>
                      </li>
                    ))}
                </ul>
              )}
              <p className="mt-6 text-[13px] text-muted">
                For full messaging and document uploads, <Link href="/register" className="text-primary underline">create an account</Link>.
              </p>
            </div>
          </div>
        </article>
      )}

      {!compact && examples.length > 0 && !found && (
        <div className="mt-10 text-[13px] text-muted">
          <p className="font-medium text-ink-soft">Recent references</p>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            {examples.map((c) => (
              <li key={c.ref}>
                <button
                  type="button"
                  className="text-primary underline underline-offset-2"
                  onClick={() => {
                    setRef(c.ref);
                    setEmail(c.ownerEmail);
                    setQuery({ ref: c.ref, email: c.ownerEmail });
                  }}
                >
                  {c.ref}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
