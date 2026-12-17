"use client";

import { notFound, useParams } from "next/navigation";
import { ProductForm } from "@/components/forms/product-form";
import { PageHeader, Skeleton, Status } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const db = useDB();
  if (!db) return <Skeleton />;
  const p = db.products.find((x) => x.id === id);
  if (!p) notFound();
  return (
    <div>
      <PageHeader back={{ href: "/portal/supplier/products", label: "My products" }} title={p.name} description={`${p.category} · ${p.company}`} actions={<Status s={p.status} />} />
      <ProductForm product={p} />
    </div>
  );
}
