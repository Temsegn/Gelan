"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Photo } from "@/components/shared/photo";
import { Skeleton } from "@/components/portal/ui";
import { B2BInquiryForm } from "@/components/site/b2b-inquiry";
import { useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";

export interface ProductExtra {
  image?: { src: string; brief: string; available: boolean };
  specs?: { label: string; value: string }[];
  tenantSlug?: string;
}

const marketLabel = { local: "Local market", export: "Export", both: "Local & export" } as const;

/** Faceted product directory over approved marketplace products (store-backed, so newly approved items appear). */
export function MarketplaceDirectory({ extras }: { extras: Record<string, ProductExtra> }) {
  const db = useDB();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string[]>([]);
  const [maker, setMaker] = useState("all");
  const market = sp.get("market") ?? "all";

  const approved = useMemo(() => db?.products.filter((p) => p.status === "approved") ?? [], [db]);
  const cats = [...new Set(approved.map((p) => p.category))].sort();
  const makers = [...new Set(approved.map((p) => p.company))].sort();
  const list = approved.filter(
    (p) =>
      (market === "all" || p.market === market || p.market === "both") &&
      (cat.length === 0 || cat.includes(p.category)) &&
      (maker === "all" || p.company === maker) &&
      (!q || `${p.name} ${p.description} ${p.company}`.toLowerCase().includes(q.toLowerCase())),
  );

  const setMarket = (m: string) => router.replace(m === "all" ? pathname : `${pathname}?market=${m}`, { scroll: false });

  if (!db) return <Skeleton rows={8} />;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <aside className="space-y-8 lg:col-span-3 lg:pr-6">
        <label className="relative block">
          <span className="sr-only">Search products</span>
          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="h-10 w-full border border-rule bg-white pl-9 pr-3 text-[14px] focus:border-ink focus:outline-none" />
        </label>
        <fieldset>
          <legend className="eyebrow">Market</legend>
          <div className="mt-3 grid border border-rule">
            {[["all", "All markets"], ["local", "Local market"], ["export", "Export"]].map(([k, l]) => (
              <button key={k} type="button" onClick={() => setMarket(k)} aria-pressed={market === k} className={cn("border-b border-rule px-3 py-2 text-left text-[14px] last:border-0", market === k ? "bg-ink text-white" : "hover:bg-paper")}>
                {l}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="eyebrow">Category</legend>
          <ul className="mt-3 space-y-2">
            {cats.map((c) => (
              <li key={c}>
                <label className="flex cursor-pointer items-center gap-2.5 text-[14px]">
                  <input type="checkbox" checked={cat.includes(c)} onChange={() => setCat(cat.includes(c) ? cat.filter((x) => x !== c) : [...cat, c])} className="accent-[var(--color-primary)]" />
                  {c} <span className="ml-auto text-muted tabular">{approved.filter((p) => p.category === c).length}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <label className="grid gap-2">
          <span className="eyebrow">Manufacturer</span>
          <select value={maker} onChange={(e) => setMaker(e.target.value)} className="h-10 border border-rule bg-white px-3 text-[14px]">
            <option value="all">All manufacturers</option>
            {makers.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        {(cat.length > 0 || maker !== "all" || q || market !== "all") && (
          <button type="button" className="text-[13px] font-medium text-primary underline" onClick={() => { setCat([]); setMaker("all"); setQ(""); setMarket("all"); }}>
            Clear all filters
          </button>
        )}
      </aside>
      <div className="lg:col-span-9">
        <p className="border-b border-ink pb-3 text-[14px] text-muted" aria-live="polite"><span className="font-semibold text-ink tabular">{list.length}</span> products</p>
        {list.length === 0 ? (
          <p className="py-12 text-center text-muted">No products match these filters.</p>
        ) : (
          <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => {
              const x = extras[p.slug];
              return (
                <li key={p.id}>
                  <Link href={`/marketplace/${p.slug}`} className="group block">
                    <Photo src={x?.image?.src ?? `/images/product-${p.slug}.jpg`} alt={p.name} brief={x?.image?.brief ?? `${p.name} product shot`} available={!!x?.image?.available} ratio="4/3" sizes="(min-width:1280px) 300px, 50vw" />
                    <p className="mt-4 text-[12px] uppercase tracking-[0.12em] text-subtle">{p.category} · {marketLabel[p.market]}</p>
                    <p className="mt-1.5 font-serif text-[20px] font-semibold leading-snug group-hover:text-primary">{p.name}</p>
                    <p className="mt-1 text-[14px] text-muted">{p.company}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export function ProductDetail({ slug, extra }: { slug: string; extra?: ProductExtra }) {
  const db = useDB();
  if (!db) return <div className="container-gg py-14"><Skeleton rows={10} /></div>;
  const p = db.products.find((x) => x.slug === slug && x.status === "approved");
  if (!p)
    return (
      <div className="container-gg py-16 text-center">
        <h1 className="text-[clamp(26px,2.6vw,36px)]">Product not found</h1>
        <p className="mt-4 text-muted">It may be awaiting approval or has been withdrawn.</p>
        <Link href="/marketplace" className="mt-8 inline-block font-medium text-primary underline">Back to marketplace</Link>
      </div>
    );
  const related = db.products.filter((x) => x.status === "approved" && x.id !== p.id && (x.company === p.company || x.category === p.category)).slice(0, 3);
  return (
    <>
      <section className="border-b border-rule bg-paper">
        <div className="container-gg pb-10 pt-10">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link href="/" className="hover:text-ink">Home</Link> <span aria-hidden>›</span> <Link href="/marketplace" className="hover:text-ink">Marketplace</Link> <span aria-hidden>›</span> <span className="text-ink">{p.name}</span>
          </nav>
        </div>
      </section>
      <div className="container-gg grid gap-10 py-14 lg:grid-cols-12 lg:gap-6 lg:py-14">
        <div className="lg:col-span-7 lg:pr-10">
          <Photo src={extra?.image?.src ?? `/images/product-${p.slug}.jpg`} alt={p.name} brief={extra?.image?.brief ?? `${p.name} product shot`} available={!!extra?.image?.available} ratio="4/3" />
          <div className="mt-2 grid grid-cols-3 gap-2">
            {["Detail", "Packaging", "Production"].map((v) => (
              <Photo key={v} src={`/images/product-${p.slug}-${v.toLowerCase()}.jpg`} alt={`${p.name} ${v}`} brief={v} available={false} ratio="4/3" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-5">
          <p className="eyebrow">{p.category}</p>
          <h1 className="mt-4 text-[clamp(28px,2.9vw,40px)] leading-tight">{p.name}</h1>
          <p className="mt-3 text-[15px]">
            by{" "}
            {extra?.tenantSlug ? <Link href={`/tenants/${extra.tenantSlug}`} className="font-medium text-primary hover:underline">{p.company}</Link> : <span className="font-medium">{p.company}</span>}
          </p>
          <p className="lead mt-6">{p.description}</p>
          <dl className="mt-8 border-t border-ink">
            {[["Market", marketLabel[p.market]], ...(p.moq ? [["Minimum order", p.moq]] : []), ...(p.priceNote ? [["Pricing", p.priceNote]] : []), ...(extra?.specs ?? []).map((s) => [s.label, s.value])].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 border-b border-rule py-3 text-[15px]">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10">
            <B2BInquiryForm counterpartId={p.supplierId} company={p.company} product={p.name} />
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="border-t border-rule bg-paper py-14">
          <div className="container-gg">
            <h2 className="text-[clamp(20px,2vw,26px)]">Related products</h2>
            <ul className="mt-6 grid gap-px bg-rule sm:grid-cols-3">
              {related.map((r) => (
                <li key={r.id} className="bg-white">
                  <Link href={`/marketplace/${r.slug}`} className="block p-5 hover:bg-paper">
                    <p className="text-[12px] uppercase tracking-[0.1em] text-subtle">{r.category}</p>
                    <p className="mt-1 font-serif text-[19px] font-semibold">{r.name}</p>
                    <p className="mt-1 text-[13px] text-muted">{r.company}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
