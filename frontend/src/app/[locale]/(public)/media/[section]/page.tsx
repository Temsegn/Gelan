import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { StatusChip } from "@/components/shared/status-chip";
import { ContentPageView, DocTable, getContentPage } from "@/components/site/content-page";
import { MediaList } from "@/components/site/media-list";
import { PageHero, RailNav, WithRail, sectionLinks } from "@/components/site/page-template";
import { documents, news, tenders } from "@/mocks/data/content";
import { TODAY } from "@/mocks/data/portal";
import { formatDate, loc } from "@/lib/utils";
import type { NewsKind } from "@/types";

type Props = { params: Promise<{ locale: string; section: string }> };

const lists: Record<string, { kind: NewsKind; title: string; lead: string; cms?: "news" | "announcement" | "event" }> = {
  news: { kind: "news", title: "News", lead: "News about the park, investment and resident companies.", cms: "news" },
  announcements: { kind: "announcement", title: "Announcements and notices", lead: "Official notices for resident companies, investors and the public.", cms: "announcement" },
  press: { kind: "press", title: "Press releases", lead: "Official statements from park administration." },
  events: { kind: "event", title: "Events", lead: "Forums, visits and meetings organised by the park.", cms: "event" },
};

export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return { title: lists[section]?.title ?? (section === "tenders" ? "Tenders and procurement" : section === "downloads" ? "Downloads" : getContentPage(`media/${section}`)?.title) };
}

const tenderTone = { open: "success", closed: "neutral", awarded: "info", cancelled: "danger" } as const;

export default async function MediaSection({ params }: Props) {
  const { locale, section } = await params;
  setRequestLocale(locale);
  const nav = sectionLinks(`/media/${section}`, locale);
  const rail = nav && <RailNav title={nav.title} links={nav.links} current={`/media/${section}`} />;
  const crumbs = [{ label: "News & media", href: "/media" }];

  const cfg = lists[section];
  if (cfg) {
    const entries = news
      .filter((n) => n.kind === cfg.kind)
      .map((n) => ({
        href: `/media/${section}/${n.slug}`,
        title: loc(n.title, locale),
        excerpt: loc(n.excerpt, locale),
        date: n.date,
        category: n.category,
        extra: n.eventDate ? `${formatDate(n.eventDate, locale)} · ${n.location}` : undefined,
      }));
    return (
      <>
        <PageHero crumbs={[...crumbs, { label: cfg.title }]} eyebrow="News & media" title={cfg.title} lead={cfg.lead} />
        <WithRail rail={rail}>
          <MediaList entries={entries} cmsType={cfg.cms} />
        </WithRail>
      </>
    );
  }

  if (section === "tenders") {
    const now = new Date(TODAY).getTime();
    return (
      <>
        <PageHero crumbs={[...crumbs, { label: "Tenders" }]} eyebrow="Procurement" title="Tenders and procurement notices" lead="Open and recent procurement opportunities. Bidding documents are available from the procurement office." />
        <WithRail rail={rail}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-ink text-[12px] uppercase tracking-[0.08em] text-muted">
                  <th className="py-3 font-medium">Reference</th>
                  <th className="py-3 font-medium">Title</th>
                  <th className="py-3 font-medium">Deadline</th>
                  <th className="py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {tenders.map((t) => {
                  const days = Math.ceil((new Date(t.deadline).getTime() - now) / 86400000);
                  return (
                    <tr key={t.id} className="border-b border-rule align-top hover:bg-paper">
                      <td className="py-4 pr-4 text-[13px] text-muted tabular">{t.ref}</td>
                      <td className="py-4 pr-4">
                        <p className="font-medium">{loc(t.title, locale)}</p>
                        <p className="mt-1 text-[13px] text-muted">{t.category} · Published {formatDate(t.published, locale)}</p>
                      </td>
                      <td className="py-4 pr-4 tabular">
                        {formatDate(t.deadline, locale)}
                        {t.status === "open" && days >= 0 && <p className={days <= 7 ? "mt-1 text-[13px] font-medium text-danger" : "mt-1 text-[13px] text-muted"}>{days} days left</p>}
                      </td>
                      <td className="py-4"><StatusChip tone={tenderTone[t.status]}>{t.status[0].toUpperCase() + t.status.slice(1)}</StatusChip></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </WithRail>
      </>
    );
  }

  if (section === "downloads") {
    const cats = [...new Set(documents.map((d) => d.category))];
    return (
      <>
        <PageHero crumbs={[...crumbs, { label: "Downloads" }]} eyebrow="Publications" title="Downloads" lead="Guides, forms, regulations and reports." />
        <WithRail rail={rail}>
          <div className="space-y-14">
            {cats.map((c) => (
              <section key={c}>
                <h2 className="mb-4 text-[clamp(19px,1.8vw,24px)]">{c}</h2>
                <DocTable docs={documents.filter((d) => d.category === c)} locale={locale} />
              </section>
            ))}
          </div>
        </WithRail>
      </>
    );
  }

  const page = getContentPage(`media/${section}`);
  if (!page) notFound();
  return <ContentPageView path={`media/${section}`} page={page} locale={locale} />;
}
