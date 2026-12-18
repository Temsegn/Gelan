import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { ContactForm } from "@/components/shared/contact-form";
import { ParkMap } from "@/components/shared/park-map";
import { DrawRule, FadeUp, LineReveal } from "@/components/motion/primitives";
import { photoCredits } from "@/lib/photo-credits";
import { formatDate, loc } from "@/lib/utils";
import { documents, news } from "@/mocks/data/content";
import { contact, departments, portals } from "@/mocks/data/park";
import { SectionMark } from "./section-mark";

/* ------------------------------------------------------------------ */
/* 10 — Digital services gateway                                       */
/* ------------------------------------------------------------------ */
export async function ServicesGateway({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  return (
    <section className="bg-primary py-16 text-white lg:py-24">
      <div className="container-gg grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4 lg:pr-10">
          <div className="lg:sticky lg:top-32">
            <SectionMark index="08" label={t("servicesEyebrow")} light />
            <LineReveal as="h2" lines={[t("servicesTitle")]} className="display-lg mt-8 text-[clamp(26px,2.8vw,40px)] !text-white" />
            <p className="mt-6 max-w-[38ch] text-[16px] leading-relaxed text-white/70">{t("servicesLead")}</p>
          </div>
        </div>
        <ul className="border-t border-white/30 lg:col-span-8">
          {portals.map((p, i) => (
            <li key={p.id} className="border-b border-white/20">
              <Link href={p.href} className="group grid grid-cols-[44px_1fr_auto] items-start gap-x-4 py-7 md:grid-cols-[64px_1fr_auto] md:py-9">
                <span className="survey pt-2 text-white/45">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-serif text-[clamp(24px,2.4vw,34px)] font-semibold leading-none tracking-[-0.04em] text-white transition-colors group-hover:text-accent">
                    {loc(p.name, locale)}
                  </span>
                  <span className="survey mt-3 block text-white/55">{loc(p.audience, locale)}</span>
                  {/* Description opens on hover/focus on wide screens; always visible on touch */}
                  <span className="grid transition-[grid-template-rows] duration-500 ease-[var(--ease-gg)] md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-visible:grid-rows-[1fr]">
                    <span className="overflow-hidden">
                      <span className="block max-w-[52ch] pt-3 text-[15.5px] leading-relaxed text-white/75">{loc(p.description, locale)}</span>
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden
                  className="mt-1 grid size-12 place-items-center border border-white/30 text-[18px] transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-ink md:size-14"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 11 — News and institutional updates                                 */
/* ------------------------------------------------------------------ */
export async function NewsEditorial({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const stories = news.filter((n) => n.kind === "news" || n.kind === "press").sort((a, b) => b.date.localeCompare(a.date));
  const [lead, ...rest] = stories;
  const notices = news.filter((n) => n.kind === "announcement").sort((a, b) => b.date.localeCompare(a.date));
  const events = news.filter((n) => n.kind === "event");
  const leadImg = lead.image?.src ?? "/images/news-lead-gg.jpg";
  const credit = photoCredits[leadImg];
  const day = (d: string) => new Date(d).getUTCDate().toString().padStart(2, "0");
  const month = (d: string) => new Intl.DateTimeFormat(locale !== "en" && (locales as readonly string[]).includes(locale) ? locale : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d));

  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="container-gg">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionMark index="09" label={t("newsEyebrow")} />
            <LineReveal as="h2" lines={[t("newsTitle")]} className="display-lg mt-8 text-[clamp(28px,3vw,44px)] text-primary" />
          </div>
          <Link href="/media/news" className="arrow-nudge inline-flex items-center gap-2 border-b border-ink pb-1 text-[15px] font-semibold hover:border-primary hover:text-primary">
            {t("allNews")} <span aria-hidden className="arrow">→</span>
          </Link>
        </div>

        {/* Lead story */}
        <FadeUp className="mt-14">
          <Link href={`/media/news/${lead.slug}`} className="group relative block overflow-hidden bg-ink">
            <div className="relative aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]">
              <Image src={leadImg} alt={loc(lead.image?.alt, locale) || loc(lead.title, locale)} fill sizes="100vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-gg)] group-hover:scale-[1.03]" />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-ink/90 p-6 text-white sm:inset-x-auto sm:left-0 sm:max-w-[640px] md:p-10">
              <p className="survey text-accent">
                {lead.category} · <time dateTime={lead.date}>{formatDate(lead.date, locale)}</time>
              </p>
              <h3 className="mt-4 font-serif text-[clamp(20px,1.8vw,28px)] font-semibold leading-[1.1] tracking-[-0.03em] !text-white">{loc(lead.title, locale)}</h3>
              <p className="mt-4 hidden text-[16px] leading-relaxed text-white/75 sm:block">{loc(lead.excerpt, locale)}</p>
            </div>
            {credit && <span className="absolute right-0 top-0 bg-ink/60 px-2 py-1 text-[10px] text-white/70">{[credit.caption, credit.author, credit.license].join(" · ")}</span>}
          </Link>
        </FadeUp>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Latest */}
          <div className="lg:col-span-5 lg:pr-8">
            <p className="survey text-subtle">{t("latest")}</p>
            <DrawRule className="mt-3" />
            <ul>
              {rest.slice(0, 3).map((n) => (
                <li key={n.id} className="border-b border-rule">
                  <Link href={`/media/news/${n.slug}`} className="group grid grid-cols-[72px_1fr] gap-5 py-6">
                    <span className="leading-none">
                      <span className="block font-serif text-[clamp(28px,2.9vw,40px)] font-semibold tracking-[-0.05em] text-primary tabular">{day(n.date)}</span>
                      <span className="survey mt-1 block text-subtle">{month(n.date)}</span>
                    </span>
                    <span>
                      <span className="survey text-leaf">{n.category}</span>
                      <span className="mt-1.5 block font-serif text-[19px] font-semibold leading-snug tracking-[-0.02em] text-ink group-hover:text-primary">{loc(n.title, locale)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Notices */}
          <div className="lg:col-span-4">
            <p className="survey text-subtle">{t("notices")}</p>
            <DrawRule className="mt-3" />
            <ul>
              {notices.map((n) => (
                <li key={n.id} className="border-b border-rule">
                  <Link href={`/media/announcements/${n.slug}`} className="group block py-5">
                    <span className="survey text-subtle">
                      <time dateTime={n.date}>{formatDate(n.date, locale)}</time> · {n.category}
                    </span>
                    <span className="mt-1.5 block text-[16px] font-medium leading-snug text-ink group-hover:text-primary">{loc(n.title, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/media/announcements" className="arrow-nudge mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-primary">
              {t("allNotices")} <span aria-hidden className="arrow">→</span>
            </Link>
          </div>

          {/* Events and publications */}
          <div className="space-y-12 lg:col-span-3">
            <div>
              <p className="survey text-subtle">{t("events")}</p>
              <DrawRule className="mt-3" />
              {events.map((e) => (
                <Link key={e.id} href={`/media/events/${e.slug}`} className="group block border-b border-rule bg-paper p-5">
                  <span className="font-serif text-[clamp(23px,2.3vw,30px)] font-semibold tracking-[-0.04em] text-primary tabular">{e.eventDate ? day(e.eventDate) : ""}</span>
                  <span className="survey ml-2 text-subtle">{e.eventDate ? month(e.eventDate) : ""}</span>
                  <span className="mt-2 block font-serif text-[18px] font-semibold leading-snug group-hover:text-primary">{loc(e.title, locale)}</span>
                  {e.location && <span className="mt-1 block text-[13px] text-muted">{e.location}</span>}
                </Link>
              ))}
            </div>
            <div>
              <p className="survey text-subtle">{t("publications")}</p>
              <DrawRule className="mt-3" />
              <ul>
                {documents.slice(0, 3).map((d) => (
                  <li key={d.id} className="border-b border-rule">
                    <Link href="/media/publications" className="group flex items-baseline justify-between gap-4 py-4">
                      <span className="text-[15px] font-medium leading-snug group-hover:text-primary">{loc(d.title, locale)}</span>
                      <span className="survey shrink-0 text-subtle">{d.fileType}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 12 — Location and contact                                           */
/* ------------------------------------------------------------------ */
export async function LocationSection({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const ct = await getTranslations("contact");
  const corridor = [t("cor_addis"), t("cor_park"), t("cor_dukem"), t("cor_bishoftu"), t("cor_mojo"), t("cor_adama")];

  return (
    <section className="bg-paper pt-16 lg:pt-24">
      <div className="container-gg">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionMark index="10" label={t("contactEyebrow")} />
            <LineReveal as="h2" lines={[t("contactTitle")]} className="display-lg mt-8 text-[clamp(28px,3vw,44px)] text-primary" />
          </div>
          <p className="self-end text-[17px] leading-relaxed text-ink-soft lg:col-span-4 lg:col-start-9">{t("contactLead")}</p>
        </div>

        {/* Corridor diagram */}
        <FadeUp className="mt-10">
          <p className="survey text-subtle">{t("corridorLabel")}</p>
          <ol className="no-scrollbar relative mt-6 flex min-w-0 items-start justify-between gap-6 overflow-x-auto pb-2">
            <span aria-hidden className="absolute left-0 right-0 top-[7px] h-px bg-ink" />
            {corridor.map((c, i) => {
              const park = i === 1;
              return (
                <li key={c} className="relative flex min-w-[96px] flex-col items-start">
                  <span aria-hidden className={park ? "size-[15px] bg-accent ring-4 ring-paper" : "size-[15px] border-2 border-ink bg-paper"} />
                  <span className={park ? "mt-4 font-serif text-[17px] font-semibold leading-tight text-primary" : "mt-4 text-[14px] text-ink-soft"}>{c}</span>
                </li>
              );
            })}
            <li className="relative flex flex-col items-end">
              <span aria-hidden className="text-[15px] leading-none">→</span>
              <span className="mt-4 whitespace-nowrap text-[14px] text-muted">{t("cor_djibouti")}</span>
            </li>
          </ol>
        </FadeUp>
      </div>

      <div className="mt-10 grid lg:grid-cols-12">
        <div className="relative min-h-[420px] lg:col-span-7 lg:min-h-full">
          <ParkMap lat={contact.coordinates.lat} lng={contact.coordinates.lng} label={loc(contact.address, locale)} className="absolute inset-0" />
        </div>
        <div className="bg-white px-6 py-14 md:px-10 lg:col-span-5 lg:py-16 lg:pl-14 xl:pr-[max(40px,calc((100vw-1320px)/2+40px))]">
          <dl className="grid gap-x-8 gap-y-6 text-[15px] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="survey text-subtle">{ct("address")}</dt>
              <dd className="mt-1.5 font-serif text-[20px] font-semibold leading-snug tracking-[-0.02em]">{loc(contact.address, locale)}</dd>
            </div>
            <div>
              <dt className="survey text-subtle">{ct("phone")}</dt>
              <dd className="mt-1.5 tabular"><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link-draw">{contact.phone}</a></dd>
            </div>
            <div>
              <dt className="survey text-subtle">{ct("email")}</dt>
              <dd className="mt-1.5"><a href={`mailto:${contact.email}`} className="link-draw">{contact.email}</a></dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="survey text-subtle">{ct("hours")}</dt>
              <dd className="mt-1.5">{loc(contact.hours, locale)}</dd>
            </div>
          </dl>
          <ul className="mt-8 border-t border-ink text-[14px]">
            {departments.map((d) => (
              <li key={d.id} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-rule py-3">
                <span className="font-medium">{loc(d.name, locale)}</span>
                <a href={`mailto:${d.email}`} className="link-draw text-muted">{d.email}</a>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <p className="survey mb-5 text-subtle">{t("writeToUs")}</p>
            <ContactForm compact departments={departments.map((d) => ({ id: d.id, name: loc(d.name, locale) }))} />
          </div>
        </div>
      </div>
    </section>
  );
}
