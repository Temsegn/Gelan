"use client";

import { fmtDate, PageHeader } from "@/components/portal/ui";
import { internalAnnouncements } from "@/mocks/data/portal";

export default function Page() {
  return (
    <div>
      <PageHeader title="Internal announcements" description="News and instructions for park staff. Not visible to the public." />
      <ul className="space-y-px bg-rule">
        {internalAnnouncements.map((a) => (
          <li key={a.id} className="bg-white px-6 py-6">
            <p className="text-[12px] text-muted">
              {fmtDate(a.at)} · {a.category} · {a.author}
              {a.pinned && <span className="ml-2 font-semibold uppercase tracking-[0.08em] text-leaf">Pinned</span>}
            </p>
            <h2 className="mt-2 font-serif text-[22px] font-semibold">{a.title}</h2>
            <p className="mt-2 max-w-[75ch] text-[15px] text-ink-soft">{a.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
