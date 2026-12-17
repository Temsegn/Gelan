"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";

export interface DirEntry {
  href: string;
  title: string;
  meta: string;
  body: string;
  group: string;
  tags?: string[];
}

/** Search + group filter over a ruled list. Used by the tenant directory. */
export function DirectoryFilter({ entries, groups, groupLabel, placeholder }: { entries: DirEntry[]; groups: [string, string][]; groupLabel: string; placeholder: string }) {
  const [q, setQ] = useState("");
  const [g, setG] = useState("all");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return entries.filter((e) => (g === "all" || e.group === g) && (!s || `${e.title} ${e.body} ${e.meta} ${(e.tags ?? []).join(" ")}`.toLowerCase().includes(s)));
  }, [entries, q, g]);

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 border-y border-ink py-4">
        <label className="relative min-w-[240px] flex-1">
          <span className="sr-only">Search</span>
          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="h-10 w-full border border-rule bg-white pl-9 pr-3 text-[14px] focus:border-ink focus:outline-none" />
        </label>
        <label className="grid gap-1 text-[12px] uppercase tracking-[0.08em] text-muted">
          {groupLabel}
          <select value={g} onChange={(e) => setG(e.target.value)} className="h-10 border border-rule bg-white px-3 pr-8 text-[14px] normal-case tracking-normal text-ink focus:border-ink focus:outline-none">
            <option value="all">All</option>
            {groups.map(([k, l]) => (
              <option key={k} value={k}>{l}</option>
            ))}
          </select>
        </label>
        <p className="ml-auto text-[14px] text-muted" aria-live="polite"><span className="font-semibold text-ink tabular">{list.length}</span> results</p>
      </div>
      {list.length === 0 ? (
        <p className="py-16 text-center text-muted">Nothing matches your search.</p>
      ) : (
        <ul>
          {list.map((e) => (
            <li key={e.href} className="border-b border-rule">
              <Link href={e.href} className="group grid gap-2 py-6 transition-colors hover:bg-paper md:grid-cols-[1.1fr_1.6fr_auto] md:items-center md:gap-8 md:px-2">
                <span>
                  <span className="block font-serif text-[21px] font-semibold group-hover:text-primary">{e.title}</span>
                  <span className="mt-1 block text-[12px] uppercase tracking-[0.1em] text-subtle">{e.meta}</span>
                </span>
                <span className="text-[15px] text-ink-soft">{e.body}</span>
                <span aria-hidden className="arrow-nudge hidden text-primary md:block"><span className="arrow">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
