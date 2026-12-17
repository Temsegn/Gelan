"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/components/portal/session";
import { Btn, Field, FileDrop, Input, Panel, Select, TabBar, Textarea } from "@/components/portal/ui";
import { saveProduct } from "@/lib/db/store";
import type { MarketProduct } from "@/mocks/data/portal";

export const productCategories = ["Food & Beverage", "Textiles", "Leather Goods", "Packaging", "Machinery", "Building Materials", "Chemicals", "Other"];

export function ProductForm({ product }: { product?: MarketProduct }) {
  const user = useSession();
  const router = useRouter();
  const [lang, setLang] = useState("en");
  const [v, setV] = useState({
    name: product?.name ?? "",
    nameAm: "",
    category: product?.category ?? "",
    market: product?.market ?? "local",
    description: product?.description ?? "",
    descriptionAm: "",
    moq: product?.moq ?? "",
    priceNote: product?.priceNote ?? "",
  });
  const [images, setImages] = useState<{ name: string; sizeKb: number }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof v, val: string) => setV((p) => ({ ...p, [k]: val }));

  const save = (status: "draft" | "pending") => {
    const e: Record<string, string> = {};
    if (v.name.trim().length < 3) e.name = "Enter a product name";
    if (!v.category) e.category = "Select a category";
    if (status === "pending" && v.description.trim().length < 20) e.description = "Add a description (20+ characters)";
    setErrors(e);
    if (Object.keys(e).length) {
      setLang("en");
      return;
    }
    const id = product?.id ?? `p-${Date.now()}`;
    saveProduct(
      {
        id,
        slug: product?.slug ?? v.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: v.name.trim(),
        supplierId: product?.supplierId ?? user.id,
        company: product?.company ?? user.org ?? user.name,
        category: v.category,
        market: v.market as MarketProduct["market"],
        description: v.description.trim(),
        moq: v.moq || undefined,
        priceNote: v.priceNote || undefined,
        status,
      },
      user,
    );
    toast.success(status === "pending" ? "Submitted for approval" : "Draft saved");
    router.push("/portal/supplier/products");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Panel>
        <TabBar active={lang} onChange={setLang} tabs={[{ id: "en", label: "English" }, { id: "am", label: "አማርኛ (Amharic)" }]} />
        {lang === "en" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Product name" htmlFor="pf-n" required error={errors.name} className="sm:col-span-2">
              <Input id="pf-n" value={v.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="Category" htmlFor="pf-c" required error={errors.category}>
              <Select id="pf-c" placeholder="Select…" options={productCategories} value={v.category} onChange={(e) => set("category", e.target.value)} />
            </Field>
            <Field label="Market" htmlFor="pf-m">
              <Select id="pf-m" value={v.market} onChange={(e) => set("market", e.target.value)} options={[{ value: "local", label: "Local market" }, { value: "export", label: "Export" }, { value: "both", label: "Local and export" }]} />
            </Field>
            <Field label="Description" htmlFor="pf-d" required error={errors.description} className="sm:col-span-2">
              <Textarea id="pf-d" rows={6} value={v.description} onChange={(e) => set("description", e.target.value)} />
            </Field>
            <Field label="Minimum order quantity" htmlFor="pf-q">
              <Input id="pf-q" value={v.moq} onChange={(e) => set("moq", e.target.value)} placeholder="e.g. 500 units" />
            </Field>
            <Field label="Price information" htmlFor="pf-p" hint="Shown to buyers; no online payment">
              <Input id="pf-p" value={v.priceNote} onChange={(e) => set("priceNote", e.target.value)} placeholder="e.g. FOB price on request" />
            </Field>
          </div>
        ) : (
          <div className="grid gap-5">
            <p className="text-[13px] text-muted">Optional. If left empty, English is shown to Amharic visitors with a notice.</p>
            <Field label="Product name (Amharic)" htmlFor="pf-na">
              <Input id="pf-na" lang="am" value={v.nameAm} onChange={(e) => set("nameAm", e.target.value)} />
            </Field>
            <Field label="Description (Amharic)" htmlFor="pf-da">
              <Textarea id="pf-da" lang="am" rows={6} value={v.descriptionAm} onChange={(e) => set("descriptionAm", e.target.value)} />
            </Field>
          </div>
        )}
      </Panel>
      <div className="space-y-6">
        <Panel title="Images">
          <FileDrop files={images} onChange={setImages} accept=".jpg,.jpeg,.png,.webp" hint="JPG, PNG or WebP · first image is the cover" />
        </Panel>
        <Panel title="Publish">
          <p className="mb-4 text-[13px] text-muted">Products are reviewed by park administration before appearing in the public marketplace.</p>
          <div className="flex flex-col gap-3">
            <Btn variant="primary" onClick={() => save("pending")}>Submit for approval</Btn>
            <Btn variant="outline" onClick={() => save("draft")}>Save draft</Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}
