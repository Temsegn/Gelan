import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/site/page-template";
import { pages } from "@/mocks/data/pages";
import { documents, infrastructure, news, products, tenants } from "@/mocks/data/content";
import { sectors } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";
import { loc } from "@/lib/utils";

export const metadata = { title: "Search" };

type Hit = { type: string; title: string; href: string; text: string };

function index(locale: string): Hit[] {
  const sect = (k: string) => (k === "press" ? "press" : k === "announcement" ? "announcements" : k === "event" ? "events" : "news");
  return [
    ...Object.entries(pages).map(([p, v]) => ({ type: "Page", title: v.title, href: `/${p}`, text: v.lead })),
    ...sectors.map((s) => ({ type: "Sector", title: loc(s.name, locale), href: `/sectors/${s.slug}`, text: loc(s.summary, locale) })),
    ...infrastructure.map((i) => ({ type: "Infrastructure", title: loc(i.name, locale), href: `/infrastructure/${i.slug}`, text: loc(i.summary, locale) })),
    ...tenants.map((t) => ({ type: "Company", title: t.name, href: `/tenants/${t.slug}`, text: loc(t.description, locale) })),
    ...products.map((p) => ({ type: "Product", title: loc(p.name, locale), href: `/marketplace/${p.slug}`, text: loc(p.description, locale) })),
    ...news.map((n) => ({ type: n.kind === "announcement" ? "Notice" : n.kind === "event" ? "Event" : "News", title: loc(n.title, locale), href: `/media/${sect(n.kind)}/${n.slug}`, text: loc(n.excerpt, locale) })),
    ...documents.map((d) => ({ type: "Document", title: loc(d.title, locale), href: "/media/downloads", text: `${d.category} · ${d.fileType}` })),
    ...sheds.filter((s) => s.status === "available").map((s) => ({ type: "Shed", title: `Factory shed ${s.code}`, href: `/investment/sheds/${s.code}`, text: `${s.areaSqm} m² · ${s.powerKva} kVA · ${s.zone} Zone · available` })),
  ];
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string; type?: string }> }) {
  const { locale } = await params;
  const { q = "", type } = await searchParams;
  setRequestLocale(locale);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const all = terms.length ? index(locale).filter((h) => terms.every((t) => `${h.title} ${h.text} ${h.type}`.toLowerCase().includes(t))) : [];
  const types = [...new Set(all.map((h) => h.type))];
  const hits = type ? all.filter((h) => h.type === type) : all;
  return (
    <>
      <PageHero crumbs={[{ label: "Search" }]} eyebrow="Search" title={q ? `Results for “${q}”` : "Search the site"}>
        <form action="" className="mt-8 flex max-w-[640px]">
          <label htmlFor="q" className="sr-only">Search</label>
          <input id="q" name="q" defaultValue={q} placeholder="Sheds, sectors, products, documents…" className="h-12 flex-1 border border-ink bg-white px-4 text-[16px] focus:outline-none" />
          <button className="h-12 bg-ink px-6 text-[15px] font-medium text-white hover:bg-primary">Search</button>
        </form>
      </PageHero>
      <section className="container-gg py-14">
        {q && (
          <div className="flex flex-wrap items-center gap-2 border-b border-ink pb-4 text-[14px]">
            <span className="mr-2 text-muted"><span className="font-semibold text-ink tabular">{hits.length}</span> results</span>
            <Link href={`/search?q=${encodeURIComponent(q)}`} className={!type ? "bg-ink px-3 py-1 text-white" : "border border-rule px-3 py-1 hover:bg-paper"}>All</Link>
            {types.map((t) => (
              <Link key={t} href={`/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(t)}`} className={type === t ? "bg-ink px-3 py-1 text-white" : "border border-rule px-3 py-1 hover:bg-paper"}>{t}</Link>
            ))}
          </div>
        )}
        {q && hits.length === 0 && <p className="py-16 text-center text-muted">No results. Try a different word, such as “shed”, “power” or “leather”.</p>}
        <ul className="max-w-[880px]">
          {hits.map((h) => (
            <li key={h.type + h.href + h.title} className="border-b border-rule">
              <Link href={h.href} className="group block py-5">
                <span className="text-[12px] uppercase tracking-[0.1em] text-subtle">{h.type}</span>
                <span className="mt-1 block font-serif text-[20px] font-semibold group-hover:text-primary">{h.title}</span>
                <span className="mt-1 block text-[15px] text-ink-soft">{h.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        {!q && (
          <div className="text-[15px] text-muted">
            Popular: {["available sheds", "power", "incentives", "leather", "tender"].map((t, i) => (
              <span key={t}>{i > 0 && " · "}<Link href={`/search?q=${encodeURIComponent(t)}`} className="text-primary underline">{t}</Link></span>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
