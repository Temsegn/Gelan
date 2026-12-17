"use client";

import { useState } from "react";
import { fmtDate, PageHeader, TabBar } from "@/components/portal/ui";
import { news } from "@/mocks/data/content";

const tenantOnly = [
  { id: "ta-1", date: "2026-12-14", category: "Tenants only", title: "Revised waste collection schedule from January", excerpt: "Collection moves to Monday, Wednesday and Friday mornings. Please place bins at designated points by 07:30." },
  { id: "ta-2", date: "2026-12-03", category: "Tenants only", title: "Annual fire safety inspections — schedule", excerpt: "Inspections of all sheds will take place between 5 and 16 January. Your slot will be confirmed by email." },
];

export default function Page() {
  const [tab, setTab] = useState("all");
  const pub = news.filter((n) => n.kind === "announcement").map((n) => ({ id: n.id, date: n.date, category: n.category, title: n.title.en, excerpt: n.excerpt.en }));
  const list = (tab === "tenant" ? tenantOnly : tab === "public" ? pub : [...tenantOnly, ...pub]).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div>
      <PageHeader title="Tenant announcements" description="Operational notices from park administration." />
      <TabBar active={tab} onChange={setTab} tabs={[{ id: "all", label: "All" }, { id: "tenant", label: "Tenants only" }, { id: "public", label: "Public notices" }]} />
      <ul className="divide-y divide-rule border-y border-rule bg-white">
        {list.map((n) => (
          <li key={n.id} className="grid gap-2 px-5 py-5 md:grid-cols-[160px_1fr]">
            <p className="text-[13px] text-muted">
              {fmtDate(n.date)}
              <span className="block text-[12px] uppercase tracking-[0.08em] text-leaf">{n.category}</span>
            </p>
            <div>
              <p className="font-serif text-[19px] font-semibold">{n.title}</p>
              <p className="mt-1 text-[14px] text-ink-soft">{n.excerpt}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
