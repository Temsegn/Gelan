import Image from "next/image";
import { FileText, Download, Play } from "lucide-react";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/shared/reveal";
import { PageHero, RailCta, RailNav, WithRail, sectionLinks, type Crumb } from "@/components/site/page-template";
import { documents, faqs } from "@/mocks/data/content";
import { pages, type Block, type ContentPage } from "@/mocks/data/pages";
import { mainNav } from "@/lib/nav";
import { formatDate, loc } from "@/lib/utils";

export function getContentPage(path: string): ContentPage | undefined {
  return pages[path];
}

/** Breadcrumbs derived from the navigation tree. */
export function crumbsFor(path: string, title: string, locale: string): Crumb[] {
  const href = "/" + path;
  const top = mainNav.find((n) => href === n.href || href.startsWith(n.href + "/"));
  const out: Crumb[] = [];
  if (top && top.href !== href) out.push({ label: loc(top.label, locale), href: top.href });
  out.push({ label: title });
  return out;
}

const ctas: Record<NonNullable<ContentPage["cta"]>, { title: string; body: string; href: string; label: string }> = {
  invest: { title: "Talk to the investment office", body: "Submit an inquiry and receive a reference number to track the response.", href: "/investment/inquiry", label: "Make an inquiry" },
  tenant: { title: "Already a company in the park?", body: "Submit and track service requests, documents and messages in the Company Portal.", href: "/portal/tenant", label: "Open Company Portal" },
  contact: { title: "Contact the park", body: "Our departments respond during office hours, Monday to Friday.", href: "/contact", label: "Contact us" },
  market: { title: "Join the B2B marketplace", body: "Register as a supplier or buyer to list products and send inquiries.", href: "/register?type=supplier", label: "Register" },
  helpdesk: { title: "Need help?", body: "Submit a helpdesk ticket and track it with your reference number.", href: "/helpdesk", label: "Open helpdesk" },
};

export function ContentPageView({ path, page, locale }: { path: string; page: ContentPage; locale: string }) {
  const section = sectionLinks("/" + path, locale);
  const cta = ctas[page.cta ?? "contact"];
  return (
    <>
      <PageHero crumbs={crumbsFor(path, page.title, locale)} eyebrow={page.eyebrow} title={page.title} lead={page.lead} image={page.image ? { ...page.image, alt: page.image.brief } : undefined} />
      <WithRail
        rail={
          <>
            {section && <RailNav title={section.title} links={section.links} current={"/" + path} />}
            <RailCta {...cta} />
          </>
        }
      >
        <div className="space-y-12">
          {page.blocks.map((b, i) => (
            <Reveal key={i}>
              <BlockView block={b} locale={locale} />
            </Reveal>
          ))}
        </div>
      </WithRail>
    </>
  );
}

function H({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <h2 className="mb-6 text-[clamp(22px,2.2vw,28px)] leading-tight">{children}</h2>;
}

export function BlockView({ block: b, locale }: { block: Block; locale: string }) {
  switch (b.type) {
    case "text":
      return (
        <section>
          <H>{b.heading}</H>
          <div className="prose-cms">
            {b.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      );
    case "numbered":
      return (
        <section>
          <H>{b.heading}</H>
          <ol className="border-t border-ink">
            {b.items.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[56px_1fr] gap-4 border-b border-rule py-6 md:grid-cols-[72px_1fr_1.3fr]">
                <span className="font-serif text-[20px] text-leaf tabular">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-[19px] font-semibold leading-snug">{t}</h3>
                <p className="col-start-2 text-[15px] leading-relaxed text-ink-soft md:col-start-3">{d}</p>
              </li>
            ))}
          </ol>
        </section>
      );
    case "steps":
      return (
        <section>
          <H>{b.heading}</H>
          <ol className="relative">
            {b.items.map(([t, d], i) => (
              <li key={t} className="relative grid grid-cols-[44px_1fr] gap-5 pb-9 last:pb-0">
                {i < b.items.length - 1 && <span aria-hidden className="absolute left-[21px] top-11 h-[calc(100%-44px)] w-px bg-rule" />}
                <span className="flex size-11 items-center justify-center border border-ink bg-white font-serif text-[17px] font-semibold tabular">{i + 1}</span>
                <div className="pt-2">
                  <h3 className="text-[19px] font-semibold">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      );
    case "facts":
      return (
        <section>
          <div className="mb-6 flex items-center gap-3">
            <H>{b.heading}</H>
          </div>
          <dl className="grid border-t border-ink sm:grid-cols-2">
            {b.items.map(([k, v]) => (
              <div key={k} className="border-b border-rule py-5 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                <dt className="text-[13px] uppercase tracking-[0.08em] text-muted">{k}</dt>
                <dd className="mt-2 font-serif text-[clamp(18px,1.6vw,22px)] tabular">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    case "links":
      return (
        <section>
          <H>{b.heading}</H>
          <ul className="border-t border-ink">
            {b.items.map(([label, href, desc]) => (
              <li key={href} className="border-b border-rule">
                <Link href={href} className="group flex items-center justify-between gap-6 py-5 transition-colors hover:bg-paper md:px-2">
                  <span>
                    <span className="block text-[18px] font-medium group-hover:text-primary">{label}</span>
                    {desc && <span className="mt-1 block text-[14px] text-muted">{desc}</span>}
                  </span>
                  <span aria-hidden className="arrow-nudge text-primary">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    case "timeline":
      return (
        <section>
          <H>{b.heading}</H>
          <ol className="border-l border-ink pl-8">
            {b.items.map(([when, t, d]) => (
              <li key={when + t} className="relative pb-10 last:pb-0">
                <span aria-hidden className="absolute -left-[37px] top-1.5 size-[9px] bg-primary" />
                <p className="eyebrow">{when}</p>
                <h3 className="mt-2 text-[21px] font-semibold">{t}</h3>
                <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-soft">{d}</p>
              </li>
            ))}
          </ol>
        </section>
      );
    case "docs": {
      const list = b.category ? documents.filter((d) => d.category === b.category) : documents;
      return (
        <section>
          <H>{b.heading ?? "Documents"}</H>
          <DocTable docs={list.length ? list : documents} locale={locale} />
        </section>
      );
    }
    case "faq": {
      const list = b.topic ? faqs.filter((f) => f.topic === b.topic) : faqs;
      return (
        <section>
          <H>{b.heading}</H>
          <FaqList items={list.map((f) => ({ q: loc(f.q, locale), a: loc(f.a, locale) }))} />
        </section>
      );
    }
    case "gallery":
      return (
        <section>
          <H>{b.heading}</H>
          <GalleryGrid items={b.items.map(([caption, src]) => ({ caption, src }))} />
        </section>
      );
    case "videos":
      return (
        <section>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {[
              ["Park overview", "/images/aerial-gg.jpg"],
              ["Inside a resident company factory", "/images/sector-light-gg.jpg"],
              ["Investment procedures explained", "/images/park-estate-walk.jpg"],
              ["Infrastructure walk-through", "/images/infra-sheds-gg.jpg"],
            ].map(([t, src]) => (
              <li key={t}>
                <div className="group relative aspect-video overflow-hidden rounded-lg bg-ink">
                  <Image src={src} alt="" fill sizes="(min-width: 640px) 40vw, 100vw" className="object-cover opacity-70 transition-transform duration-700 group-hover:scale-[1.03]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" />
                  <span aria-hidden className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/50 backdrop-blur-sm">
                    <Play className="ml-0.5 size-5 fill-current" />
                  </span>
                  <span className="absolute bottom-3 left-3 text-[11px] uppercase tracking-[0.1em] text-white/70">Video coming soon</span>
                </div>
                <p className="mt-3 text-[17px] font-medium">{t}</p>
              </li>
            ))}
          </ul>
        </section>
      );
    case "org":
      return <OrgChart />;
    case "notice":
      return <p className="border-l-2 border-accent bg-paper px-5 py-4 text-[14px] text-ink-soft">{b.body}</p>;
  }
}

export function DocTable({ docs, locale }: { docs: typeof documents; locale: string }) {
  return (
    <table className="w-full text-left text-[15px]">
      <thead>
        <tr className="border-b border-ink text-[12px] uppercase tracking-[0.08em] text-muted">
          <th className="py-3 font-medium">Document</th>
          <th className="hidden py-3 font-medium sm:table-cell">Category</th>
          <th className="hidden py-3 font-medium md:table-cell">Published</th>
          <th className="py-3 text-right font-medium">File</th>
        </tr>
      </thead>
      <tbody>
        {docs.map((d) => (
          <tr key={d.id} className="border-b border-rule transition-colors hover:bg-paper">
            <td className="py-4 pr-4">
              <span className="flex items-center gap-3">
                <FileText aria-hidden className="size-4 shrink-0 text-muted" />
                {loc(d.title, locale)}
              </span>
            </td>
            <td className="hidden py-4 text-muted sm:table-cell">{d.category}</td>
            <td className="hidden py-4 text-muted tabular md:table-cell">{formatDate(d.published, locale)}</td>
            <td className="py-4 text-right">
              <a href="#" aria-label={`Download ${loc(d.title, locale)} (${d.fileType}, ${Math.round(d.sizeKb / 100) / 10} MB)`} className="inline-flex items-center gap-2 text-[13px] font-medium text-primary hover:underline">
                <Download aria-hidden className="size-3.5" />
                {d.fileType} · {d.sizeKb >= 1000 ? `${(d.sizeKb / 1000).toFixed(1)} MB` : `${d.sizeKb} KB`}
              </a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="border-t border-ink">
      {items.map((f) => (
        <details key={f.q} className="group border-b border-rule">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[18px] font-medium [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden className="text-[clamp(18px,1.6vw,22px)] font-light text-primary transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="max-w-[65ch] pb-6 text-[15px] leading-relaxed text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

function OrgChart() {
  const units = [
    ["Investment Promotion & Facilitation", "Inquiries, applications, allocation"],
    ["Resident Company Services & Aftercare", "Service requests, complaints, relations"],
    ["Infrastructure & Utilities", "Power, water, roads, wastewater, ICT"],
    ["Finance & Administration", "Finance, procurement, HR, legal"],
    ["Communications & Media", "Website, media, events"],
  ];
  return (
    <section aria-label="Organisational structure">
      <div className="flex flex-col items-center">
        <div className="border border-ink bg-white px-8 py-4 text-center">
          <p className="eyebrow">Board</p>
          <p className="mt-1 font-serif text-[18px] font-semibold">Park Board</p>
        </div>
        <span aria-hidden className="h-8 w-px bg-ink" />
        <div className="bg-primary px-8 py-4 text-center text-white">
          <p className="text-[11px] uppercase tracking-[0.12em] text-white/70">Executive</p>
          <p className="mt-1 font-serif text-[18px] font-semibold">General Manager</p>
        </div>
        <span aria-hidden className="h-8 w-px bg-ink" />
      </div>
      <ul className="grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
        {units.map(([n, d]) => (
          <li key={n} className="bg-white p-5">
            <p className="text-[16px] font-semibold">{n}</p>
            <p className="mt-1.5 text-[13px] text-muted">{d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
