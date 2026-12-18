"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { StatusChip } from "@/components/shared/status-chip";
import { useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";

export interface MediaEntry {
  href: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  extra?: string;
}

const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

/** News / announcements / press / events listing with search, category and year filters. */
export function MediaList({ entries, cmsType }: { entries: MediaEntry[]; cmsType?: "news" | "announcement" | "event" }) {
  const db = useDB();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [year, setYear] = useState("all");

  // Items published through the CMS that aren't in the seeded list (demo: editor → approver → publish flow).
  const cms: MediaEntry[] = useMemo(
    () =>
      cmsType && db
        ? db.content
            .filter((c) => c.type === cmsType && c.status === "published" && !entries.some((e) => e.title === c.title))
            .map((c) => ({ href: `#${c.slug}`, title: c.title, excerpt: (c.body.en ?? "").replace(/<[^>]+>/g, "").slice(0, 180), date: c.updatedAt, category: "Published via CMS" }))
        : [],
    [db, cmsType, entries],
  );
  const all = [...cms, ...entries].sort((a, b) => b.date.localeCompare(a.date));
  const cats = [...new Set(all.map((e) => e.category))];
  const years = [...new Set(all.map((e) => e.date.slice(0, 4)))].sort().reverse();
  const list = all.filter((e) => (cat === "all" || e.category === cat) && (year === "all" || e.date.startsWith(year)) && (!q || `${e.title} ${e.excerpt}`.toLowerCase().includes(q.toLowerCase())));

  const sel = "h-10 border border-rule bg-white px-3 pr-8 text-[14px] focus:border-ink focus:outline-none";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-y border-ink py-4">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search</span>
          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-10 w-full border border-rule bg-white pl-9 pr-3 text-[14px] focus:border-ink focus:outline-none" />
        </label>
        <select aria-label="Category" className={sel} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Year" className={sel} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="all">All years</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
        <p className="ml-auto text-[14px] text-muted"><span className="font-semibold text-ink tabular">{list.length}</span> items</p>
      </div>
      {list.length === 0 ? (
        <p className="py-12 text-center text-muted">No items match.</p>
      ) : (
        <ul>
          {list.map((e) => (
            <li key={e.href + e.title} className="border-b border-rule">
              <Link href={e.href} className={cn("group grid gap-3 py-7 transition-colors hover:bg-paper md:grid-cols-[180px_1fr_24px] md:gap-8 md:px-2", e.href.startsWith("#") && "pointer-events-none")}>
                <span className="text-[13px] text-muted">
                  <time dateTime={e.date} className="block tabular">{fmt(e.date)}</time>
                  <span className="mt-1 block uppercase tracking-[0.1em] text-subtle">{e.category}</span>
                </span>
                <span>
                  <span className="block font-serif text-[clamp(18px,1.6vw,22px)] font-semibold leading-snug group-hover:text-primary">{e.title}</span>
                  <span className="mt-2 block max-w-[70ch] text-[15px] leading-relaxed text-ink-soft">{e.excerpt}</span>
                  {e.extra && <span className="mt-3 inline-block"><StatusChip tone="info">{e.extra}</StatusChip></span>}
                </span>
                <span aria-hidden className="arrow-nudge hidden text-primary md:block"><span className="arrow">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
