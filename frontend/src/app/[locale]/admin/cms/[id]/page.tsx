"use client";

import { notFound, useParams } from "next/navigation";
import { ContentEditor } from "@/components/cms/editor";
import { Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const db = useDB();
  if (!db) return <Skeleton />;
  const item = db.content.find((c) => c.id === id);
  if (!item) notFound();
  return <ContentEditor key={item.id + item.versions.length} item={item} />;
}
