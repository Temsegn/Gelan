"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BtnLink, DataTable, fmtDate, PageHeader, Skeleton, Status, TabBar } from "@/components/portal/ui";
import { getUser } from "@/lib/auth/roles";
import { useDB } from "@/lib/db/store";
import { localeMeta, locales } from "@/i18n/routing";
import type { ContentItem } from "@/mocks/data/portal";

function Inner() {
  const db = useDB();
  const [tab, setTab] = useState(useSearchParams().get("status") ?? "all");
  if (!db) return <Skeleton />;
  const statuses = ["all", "draft", "in-review", "approved", "published", "archived"];
  const rows = db.content.filter((c) => tab === "all" || c.status === tab);
  return (
    <div>
      <PageHeader title="Content" description="Pages, news, announcements, events, tenders, FAQs and banners in English, Amharic and Afaan Oromo." actions={<BtnLink href="/admin/cms/new">New content</BtnLink>} />
      <TabBar active={tab} onChange={setTab} tabs={statuses.map((s) => ({ id: s, label: s === "in-review" ? "Awaiting approval" : s[0].toUpperCase() + s.slice(1), count: db.content.filter((c) => s === "all" || c.status === s).length }))} />
      <DataTable<ContentItem>
        key={tab}
        rows={[...rows].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))}
        rowHref={(c) => `/admin/cms/${c.id}`}
        exportName="content"
        columns={[
          { key: "t", header: "Title", cell: (c) => c.title, value: (c) => c.title },
          { key: "ty", header: "Type", cell: (c) => <span className="capitalize">{c.type}</span>, value: (c) => c.type },
          {
            key: "l",
            header: "Languages",
            cell: (c) => (
              <span className="flex gap-1">
                {locales.map((l) => (
                  <span key={l} title={localeMeta[l].label} className={c.locales[l] ? "bg-primary-tint px-1 text-[11px] font-semibold uppercase text-primary" : "px-1 text-[11px] uppercase text-subtle line-through"}>{l}</span>
                ))}
              </span>
            ),
            value: (c) => locales.filter((l) => c.locales[l]).join(" "),
          },
          { key: "a", header: "Author", cell: (c) => getUser(c.authorId)?.name, value: (c) => getUser(c.authorId)?.name ?? "" },
          { key: "s", header: "Status", cell: (c) => <Status s={c.status} />, value: (c) => c.status },
          { key: "u", header: "Updated", cell: (c) => fmtDate(c.updatedAt), value: (c) => c.updatedAt, sortable: true },
        ]}
        filters={[{ key: "ty", label: "Type", options: ["page", "news", "announcement", "event", "tender", "faq", "banner"], match: (c, v) => c.type === v }]}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
