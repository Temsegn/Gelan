import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/shared/photo";
import { PageHero, RailFacts, WithRail } from "@/components/site/page-template";
import { news } from "@/mocks/data/content";
import { photoAvailable } from "@/lib/photos.server";
import { formatDate, loc } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; section: string; slug: string }> };

const sectionTitle: Record<string, string> = { news: "News", announcements: "Announcements", press: "Press releases", events: "Events" };

export async function generateMetadata({ params }: Props) {
  const { slug, locale } = await params;
  const n = news.find((x) => x.slug === slug);
  return n ? { title: loc(n.title, locale), description: loc(n.excerpt, locale) } : {};
}

export default async function Article({ params }: Props) {
  const { locale, section, slug } = await params;
  setRequestLocale(locale);
  const n = news.find((x) => x.slug === slug);
  if (!n || !sectionTitle[section]) notFound();
  const more = news.filter((x) => x.kind === n.kind && x.id !== n.id).slice(0, 4);

  return (
    <>
      <PageHero crumbs={[{ label: "News & media", href: "/media" }, { label: sectionTitle[section], href: `/media/${section}` }, { label: loc(n.title, locale) }]} eyebrow={`${n.category} · ${formatDate(n.date, locale)}`} title={loc(n.title, locale)} lead={loc(n.excerpt, locale)} />
      <WithRail
        rail={
          <>
            {n.kind === "event" && (
              <RailFacts title="Event details" items={[{ label: "Date", value: n.eventDate ? formatDate(n.eventDate, locale) : "TBC" }, { label: "Location", value: n.location ?? "TBC" }, { label: "Registration", value: "Opens soon" }]} />
            )}
            {more.length > 0 && (
              <div>
                <p className="eyebrow">More {sectionTitle[section].toLowerCase()}</p>
                <ul className="mt-4 border-t border-ink">
                  {more.map((m) => (
                    <li key={m.id} className="border-b border-rule">
                      <Link href={`/media/${section}/${m.slug}`} className="group block py-4">
                        <p className="text-[12px] text-muted tabular">{formatDate(m.date, locale)}</p>
                        <p className="mt-1 text-[15px] font-medium leading-snug group-hover:text-primary">{loc(m.title, locale)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        }
      >
        {n.image && <Photo src={n.image.src} alt={loc(n.image.alt, locale)} brief={n.image.brief} available={photoAvailable(n.image.src)} ratio="16/9" />}
        <article className="prose-cms mt-10">
          <p>{loc(n.excerpt, locale)}</p>
          <p>This is a sample article. In production, the full text, images and attachments are written in the CMS, translated into the six site languages, and published after approval.</p>
        </article>
        <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-rule pt-6 text-[14px]">
          <span className="text-muted">Share</span>
          {["Facebook", "LinkedIn", "X", "Telegram"].map((s) => (
            <a key={s} href="#" className="font-medium text-ink-soft hover:text-primary">{s}</a>
          ))}
          <Link href={`/media/${section}`} className="ml-auto font-medium text-primary hover:underline">← All {sectionTitle[section].toLowerCase()}</Link>
        </div>
      </WithRail>
    </>
  );
}
