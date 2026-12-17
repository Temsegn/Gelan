import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { Eyebrow, SectionHeader } from "@/components/shared/section-header";
import { Link } from "@/i18n/navigation";
import { photoAvailable } from "@/lib/photos.server";
import { formatDate, loc } from "@/lib/utils";
import { news } from "@/mocks/data/content";
import { portals } from "@/mocks/data/park";

/** Ruled two-column list of portals — not an icon card grid. */
export async function DigitalServices({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("common");

  return (
    <section className="section bg-primary text-white">
      <div className="container-gg grid gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4 lg:pr-10">
          <Eyebrow index="07" light>{t("servicesEyebrow")}</Eyebrow>
          <h2 className="mt-5 text-[34px] text-white md:text-[42px]">{t("servicesTitle")}</h2>
        </div>
        <ul className="grid border-t border-white/30 md:grid-cols-2 md:gap-x-12 lg:col-span-8">
          {portals.map((p) => (
            <li key={p.id} className="border-b border-white/20">
              <Link href={p.href} className="arrow-nudge group flex h-full flex-col py-7">
                <span className="text-[12px] uppercase tracking-[0.12em] text-white/55">{loc(p.audience, locale)}</span>
                <span className="mt-2 font-serif text-[22px] font-semibold text-white">{loc(p.name, locale)}</span>
                <span className="mt-2 max-w-[40ch] text-[15px] leading-relaxed text-white/75">{loc(p.description, locale)}</span>
                <span className="mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-accent">
                  <span className="link-draw pb-px">{c("access")}</span>
                  <span aria-hidden className="arrow">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Lead story + headline list + official notices column. */
export async function News({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("common");

  const stories = news.filter((n) => n.kind === "news" || n.kind === "press").sort((a, b) => b.date.localeCompare(a.date));
  const [lead, ...others] = stories;
  const notices = news.filter((n) => n.kind === "announcement").sort((a, b) => b.date.localeCompare(a.date));
  const event = news.find((n) => n.kind === "event");
  const leadImg = lead.image?.src ?? "/images/news-lead.jpg";

  return (
    <section className="section">
      <div className="container-gg">
        <SectionHeader index="08" eyebrow={t("newsEyebrow")} title={t("newsTitle")} action={<ArrowLink href="/media/news">{t("allNews")}</ArrowLink>} />

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-6">
          <article className="group lg:col-span-6 lg:pr-6">
            <Link href={`/media/news/${lead.slug}`} className="block">
              <Photo src={leadImg} alt={loc(lead.title, locale)} brief={lead.image?.brief} available={photoAvailable(leadImg)} ratio="3/2" placeholderLabel={c("placeholderPhoto")} />
              <p className="mt-6 text-[13px] text-muted">
                <time dateTime={lead.date}>{formatDate(lead.date, locale)}</time> · {lead.category}
              </p>
              <h3 className="mt-2 text-[26px] leading-snug group-hover:text-primary md:text-[30px]">{loc(lead.title, locale)}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{loc(lead.excerpt, locale)}</p>
            </Link>
          </article>

          <ul className="border-t border-ink lg:col-span-3">
            {others.slice(0, 3).map((n) => (
              <li key={n.id} className="border-b border-rule">
                <Link href={`/media/news/${n.slug}`} className="group block py-6">
                  <p className="text-[13px] text-muted"><time dateTime={n.date}>{formatDate(n.date, locale)}</time></p>
                  <p className="mt-2 font-serif text-[18px] font-semibold leading-snug group-hover:text-primary">{loc(n.title, locale)}</p>
                </Link>
              </li>
            ))}
          </ul>

          <aside aria-labelledby="notices-title" className="bg-paper p-6 lg:col-span-3 lg:p-7">
            <h3 id="notices-title" className="eyebrow !font-sans !text-[12px]">{t("notices")}</h3>
            <ul className="mt-4">
              {notices.map((n) => (
                <li key={n.id} className="border-b border-rule-strong last:border-b-0">
                  <Link href={`/media/announcements/${n.slug}`} className="group block py-4">
                    <p className="text-[12px] text-muted tabular"><time dateTime={n.date}>{formatDate(n.date, locale)}</time> · {n.category}</p>
                    <p className="mt-1 text-[15px] font-medium leading-snug group-hover:text-primary">{loc(n.title, locale)}</p>
                  </Link>
                </li>
              ))}
            </ul>
            {event && (
              <div className="mt-4 border-t border-ink pt-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-leaf">{t("events")}</p>
                <Link href={`/media/events/${event.slug}`} className="group mt-2 block">
                  <p className="font-serif text-[18px] font-semibold leading-snug group-hover:text-primary">{loc(event.title, locale)}</p>
                  <p className="mt-1 text-[13px] text-muted">
                    {event.eventDate && formatDate(event.eventDate, locale)} · {event.location}
                  </p>
                </Link>
              </div>
            )}
            <ArrowLink href="/media/announcements" className="mt-6">{t("allNotices")}</ArrowLink>
          </aside>
        </div>
      </div>
    </section>
  );
}
