import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/shared/photo";
import { PageHero } from "@/components/site/page-template";
import { news, tenders } from "@/mocks/data/content";
import { photoAvailable } from "@/lib/photos.server";
import { formatDate, loc } from "@/lib/utils";

export const metadata = { title: "News and media" };

const sections = [
  ["News", "/media/news"], ["Announcements", "/media/announcements"], ["Press releases", "/media/press"], ["Events", "/media/events"],
  ["Photo gallery", "/media/photos"], ["Video gallery", "/media/videos"], ["Publications", "/media/publications"], ["Downloads", "/media/downloads"],
  ["Tenders", "/media/tenders"], ["FAQ", "/media/faq"],
];

export default async function MediaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const stories = news.filter((n) => n.kind === "news" || n.kind === "press");
  const [lead, ...rest] = stories;
  const notices = news.filter((n) => n.kind === "announcement");
  const leadImg = lead.image?.src ?? "/images/news-lead-gg.jpg";
  const sect = (k: string) => (k === "press" ? "press" : k === "announcement" ? "announcements" : k === "event" ? "events" : "news");
  return (
    <>
      <PageHero crumbs={[{ label: "News & media" }]} eyebrow="News & media" title="News, notices and publications">
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
          {sections.map(([l, h]) => (
            <li key={h}><Link href={h} className="link-draw text-ink-soft hover:text-ink">{l}</Link></li>
          ))}
        </ul>
      </PageHero>
      <section className="section">
        <div className="container-gg grid gap-12 lg:grid-cols-12 lg:gap-6">
          <Link href={`/media/${sect(lead.kind)}/${lead.slug}`} className="group lg:col-span-7 lg:pr-8">
            <Photo src={leadImg} alt={loc(lead.title, locale)} brief={lead.image?.brief} available={photoAvailable(leadImg)} ratio="3/2" />
            <p className="mt-6 text-[13px] text-muted">{formatDate(lead.date, locale)} · {lead.category}</p>
            <h2 className="mt-2 text-[clamp(24px,2.4vw,32px)] leading-snug group-hover:text-primary">{loc(lead.title, locale)}</h2>
            <p className="mt-3 text-[16px] text-ink-soft">{loc(lead.excerpt, locale)}</p>
          </Link>
          <div className="lg:col-span-5">
            <ul className="border-t border-ink">
              {rest.map((n) => (
                <li key={n.id} className="border-b border-rule">
                  <Link href={`/media/${sect(n.kind)}/${n.slug}`} className="group block py-5">
                    <p className="text-[13px] text-muted">{formatDate(n.date, locale)} · {n.kind === "press" ? "Press release" : n.category}</p>
                    <p className="mt-1.5 font-serif text-[19px] font-semibold leading-snug group-hover:text-primary">{loc(n.title, locale)}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/media/news" className="mt-5 inline-block text-[14px] font-medium text-primary hover:underline">All news →</Link>
          </div>
        </div>
      </section>
      <section className="section bg-paper">
        <div className="container-gg grid gap-12 lg:grid-cols-2 lg:gap-10">
          <div>
            <div className="flex items-baseline justify-between"><h2 className="text-[clamp(20px,2vw,26px)]">Official notices</h2><Link href="/media/announcements" className="text-[14px] font-medium text-primary">All →</Link></div>
            <ul className="mt-5 border-t border-ink">
              {notices.map((n) => (
                <li key={n.id} className="border-b border-rule-strong">
                  <Link href={`/media/announcements/${n.slug}`} className="group block py-4">
                    <p className="text-[12px] text-muted tabular">{formatDate(n.date, locale)} · {n.category}</p>
                    <p className="mt-1 text-[16px] font-medium group-hover:text-primary">{loc(n.title, locale)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="flex items-baseline justify-between"><h2 className="text-[clamp(20px,2vw,26px)]">Open tenders</h2><Link href="/media/tenders" className="text-[14px] font-medium text-primary">All →</Link></div>
            <ul className="mt-5 border-t border-ink">
              {tenders.filter((t) => t.status === "open").map((t) => (
                <li key={t.id} className="border-b border-rule-strong py-4">
                  <p className="text-[12px] text-muted tabular">{t.ref} · Closes {formatDate(t.deadline, locale)}</p>
                  <Link href="/media/tenders" className="mt-1 block text-[16px] font-medium hover:text-primary">{loc(t.title, locale)}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
