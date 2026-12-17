/**
 * Homepage sections — restrained institutional layout.
 * Plain typography, real photography, hairline rules. No decorative motion.
 */
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { ArrowLink } from "@/components/shared/arrow-link";
import { ParkMap } from "@/components/shared/park-map";
import { Button } from "@/components/ui/button";
import { photoCredits } from "@/lib/photo-credits";
import { formatDate, loc } from "@/lib/utils";
import { infrastructure, news, products, tenants } from "@/mocks/data/content";
import { contact, departments, parkFacts, portals } from "@/mocks/data/park";
import { getSector, sectors } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";

const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);

function Heading({ eyebrow, title, lead, light, action }: { eyebrow: string; title: string; lead?: string; light?: boolean; action?: React.ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <p className={light ? "text-[13px] font-semibold uppercase tracking-[0.12em] text-white/70" : "text-[13px] font-semibold uppercase tracking-[0.12em] text-leaf"}>{eyebrow}</p>
        <h2 className={light ? "mt-3 text-[clamp(28px,3vw,40px)] !text-white" : "mt-3 text-[clamp(28px,3vw,40px)]"}>{title}</h2>
      </div>
      {(lead || action) && (
        <div className="lg:col-span-4 lg:col-start-9">
          {lead && <p className={light ? "text-[16px] leading-relaxed text-white/75" : "text-[16px] leading-relaxed text-ink-soft"}>{lead}</p>}
          {action && <div className="mt-4">{action}</div>}
        </div>
      )}
    </div>
  );
}

/* ───────────── Hero ───────────── */
export async function Hero() {
  const t = await getTranslations("home");
  const src = "/images/infra-sheds.jpg";
  const credit = photoCredits[src];
  return (
    <section className="relative isolate flex min-h-[600px] items-end overflow-hidden bg-primary-deep text-white h-[78svh] max-h-[860px]">
      <Image src={src} alt="Factory buildings along an estate road, with the highlands behind" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(6,28,18,0.82)_0%,rgba(6,28,18,0.55)_45%,rgba(6,28,18,0.15)_100%)]" />
      <div className="container-gg pb-16 pt-40 lg:pb-24">
        <h1 className="max-w-[18ch] text-[clamp(36px,4.6vw,64px)] font-semibold leading-[1.06] tracking-[-0.03em] !text-white">
          {t("heroLine1")} {t("heroLine2")} {t("heroLine3")}
        </h1>
        <p className="mt-5 max-w-[54ch] text-[17px] leading-relaxed text-white/85 md:text-[18px]">{t("heroIntro")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="accent" size="lg">
            <Link href="/investment">{t("heroPrimary")}</Link>
          </Button>
          <Button asChild variant="outline-light" size="lg">
            <Link href="/about">{t("overviewCta")}</Link>
          </Button>
        </div>
      </div>
      {credit && <p className="absolute bottom-3 right-4 text-[11px] text-white/55">{`${credit.caption} · ${credit.author} · ${credit.license}`}</p>}
    </section>
  );
}

/* ───────────── About + key figures ───────────── */
export async function About({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const pillars = (["purpose", "development", "investment", "services"] as const).map((k) => ({ title: t(`pillar_${k}_title`), body: t(`pillar_${k}_body`) }));
  const fact = (id: string) => parkFacts.find((f) => f.id === id)!;
  const figures = [
    { value: `${fmt(sheds.reduce((s, x) => s + x.areaSqm, 0))} m²`, label: t("glanceFloor") },
    { value: fact("sheds").value, label: loc(fact("sheds").label, locale) },
    { value: String(sheds.filter((s) => s.status === "available").length), label: t("glanceAvailable") },
    { value: String(tenants.filter((x) => x.approved).length), label: t("glanceMakers") },
  ];
  return (
    <section id="overview" className="scroll-mt-24 bg-white py-20 lg:py-28">
      <div className="container-gg">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-leaf">{t("overviewEyebrow")}</p>
            <h2 className="mt-3 text-[clamp(28px,3vw,40px)]">{t("whyTitle")}</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-ink-soft">{t("overviewStatement")}</p>
            <ArrowLink href="/about" className="mt-6">
              {t("overviewCta")}
            </ArrowLink>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {pillars.map((p) => (
              <div key={p.title} className="border-t border-rule-strong py-6">
                <dt className="text-[17px] font-semibold text-ink">{p.title}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-ink-soft">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <dl className="mt-16 grid grid-cols-2 border-y border-rule-strong lg:mt-20 lg:grid-cols-4">
          {figures.map((f, i) => (
            <div key={f.label} className={`flex flex-col-reverse gap-1 px-1 py-7 lg:px-8 ${i > 0 ? "lg:border-l lg:border-rule" : "lg:pl-0"} ${i % 2 === 1 ? "border-l border-rule pl-5 lg:pl-8" : ""} ${i < 2 ? "border-b border-rule lg:border-b-0" : ""}`}>
              <dt className="text-[14px] text-muted">{f.label}</dt>
              <dd className="tabular text-[clamp(28px,2.6vw,38px)] font-semibold tracking-[-0.02em] text-primary">{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[12.5px] text-subtle">{t("glanceLead")}</p>
      </div>
    </section>
  );
}

/* ───────────── Investment ───────────── */
export async function Investment() {
  const t = await getTranslations("home");
  const routes = [
    { title: t("inv_sheds_kicker"), body: t("inv_sheds_body"), href: "/investment/sheds" },
    { title: t("inv_land_kicker"), body: t("inv_land_body"), href: "/investment/land" },
    { title: t("inv_sectors_kicker"), body: t("inv_sectors_body"), href: "/investment/priority-sectors" },
    { title: t("inv_proc_kicker"), body: t("inv_proc_body"), href: "/investment/procedures" },
    { title: t("inv_fac_kicker"), body: t("inv_fac_body"), href: "/investment/inquiry" },
  ];
  return (
    <section className="bg-paper py-20 lg:py-28">
      <div className="container-gg grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-leaf">{t("investEyebrow")}</p>
          <h2 className="mt-3 text-[clamp(28px,3vw,40px)]">
            {t("investHeadA")} {t("investHeadB")}
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">{t("investLead")}</p>
          <div className="relative mt-8 aspect-[4/3] overflow-hidden">
            <Image src="/images/shed-interior.jpg" alt="Machinist working in a factory workshop" fill sizes="(min-width:1024px) 38vw, 100vw" className="object-cover" />
          </div>
          <Button asChild className="mt-8">
            <Link href="/investment/inquiry">{t("submitInquiry")}</Link>
          </Button>
        </div>
        <ol className="lg:col-span-6 lg:col-start-7">
          {routes.map((r, i) => (
            <li key={r.title} className="border-t border-rule-strong last:border-b">
              <Link href={r.href} className="group grid grid-cols-[40px_1fr_auto] gap-4 py-6">
                <span className="tabular pt-0.5 text-[14px] text-subtle">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-[18px] font-semibold text-ink group-hover:text-primary">{r.title}</span>
                  <span className="mt-1.5 block text-[15px] leading-relaxed text-ink-soft">{r.body}</span>
                </span>
                <span aria-hidden className="pt-0.5 text-primary transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── Sectors ───────────── */
const sectorImage: Record<string, string> = {
  "agro-processing": "/images/product-milk.jpg",
  "light-manufacturing": "/images/product-fabric.jpg",
  "assembly-engineering": "/images/shed-interior.jpg",
  "construction-materials": "/images/news-lead.jpg",
  sme: "/images/infra-water.jpg",
  other: "/images/infra-common.jpg",
};

export async function Sectors({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="container-gg">
        <Heading eyebrow={t("sectorsEyebrow")} title={t("sectorsTitle")} lead={t("sectorsLead")} action={<ArrowLink href="/sectors">{t("sectorsAll")}</ArrowLink>} />
        <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s) => (
            <li key={s.slug}>
              <Link href={`/sectors/${s.slug}`} className="group block">
                <div className="relative aspect-[3/2] overflow-hidden bg-paper">
                  <Image src={sectorImage[s.slug] ?? s.image.src} alt={loc(s.image.alt, locale) || loc(s.name, locale)} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <h3 className="mt-5 text-[19px] font-semibold text-ink group-hover:text-primary">{loc(s.name, locale)}</h3>
                <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-ink-soft">{loc(s.summary, locale)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── Infrastructure ───────────── */
export async function Infrastructure({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const items = infrastructure.filter((i) => i.slug !== "buildings").slice(0, 6);
  return (
    <section className="bg-paper py-20 lg:py-28">
      <div className="container-gg">
        <Heading eyebrow={t("infraEyebrow")} title={t("infraTitle")} action={<ArrowLink href="/infrastructure">{t("infraDetails")}</ArrowLink>} />
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="relative aspect-[4/3] overflow-hidden lg:col-span-5 lg:aspect-auto">
            <Image src="/images/infra-water.jpg" alt="Industrial hall and water tower" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7">
            {items.map((i) => {
              const spec = i.specs[0];
              return (
                <div key={i.slug} className="border-t border-rule-strong py-6">
                  <dt>
                    <Link href={`/infrastructure/${i.slug}`} className="text-[17px] font-semibold text-ink hover:text-primary">
                      {loc(i.name, locale)}
                    </Link>
                  </dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-ink-soft">{loc(i.summary, locale)}</dd>
                  {spec && (
                    <dd className="mt-3 text-[13.5px] text-muted">
                      {loc(spec.label, locale)}: <span className="tabular font-medium text-ink">{spec.value}</span>
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Tenants and products ───────────── */
export async function TenantsAndProducts({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const list = tenants.filter((x) => x.approved).slice(0, 6);
  const featured = products.slice(0, 4);
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="container-gg">
        <Heading eyebrow={t("tenantsEyebrow")} title={t("tenantsTitle")} lead={t("tenantsLead")} action={<ArrowLink href="/tenants">{t("tenantDirectory")}</ArrowLink>} />
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-ink/80 text-[13px] text-muted">
                <th scope="col" className="py-3 pr-6 font-medium">{t("col_company")}</th>
                <th scope="col" className="py-3 pr-6 font-medium">{t("col_activity")}</th>
                <th scope="col" className="py-3 pr-6 font-medium">{t("col_sector")}</th>
                <th scope="col" className="py-3 font-medium">{t("col_shed")}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id} className="border-b border-rule">
                  <td className="py-4 pr-6">
                    <Link href={`/tenants/${x.slug}`} className="font-semibold text-ink hover:text-primary">
                      {x.name}
                    </Link>
                  </td>
                  <td className="py-4 pr-6 text-ink-soft">{loc(x.description, locale)}</td>
                  <td className="py-4 pr-6 text-muted">{getSector(x.sector) ? loc(getSector(x.sector)!.name, locale) : ""}</td>
                  <td className="tabular py-4 text-muted">{x.shedCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-20 grid gap-10 border-t border-rule-strong pt-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-leaf">{t("marketEyebrow")}</p>
            <h3 className="mt-3 text-[26px]">{t("marketTitle")}</h3>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{t("marketLead")}</p>
            <ArrowLink href="/marketplace" className="mt-5">
              {t("browseProducts")}
            </ArrowLink>
          </div>
          <ul className="grid grid-cols-2 gap-6 lg:col-span-8 lg:grid-cols-4">
            {featured.map((p) => (
              <li key={p.id}>
                <Link href={`/marketplace/${p.slug}`} className="group block">
                  <div className="relative aspect-square overflow-hidden bg-paper">
                    <Image src={p.image.src} alt={loc(p.image.alt, locale)} fill sizes="(min-width:1024px) 15vw, 45vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                  <p className="mt-3 text-[15px] font-semibold text-ink group-hover:text-primary">{loc(p.name, locale)}</p>
                  <p className="text-[13px] text-muted">{tenants.find((x) => x.id === p.tenantId)?.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Digital services ───────────── */
export async function Services({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  return (
    <section className="bg-primary py-20 text-white lg:py-28">
      <div className="container-gg">
        <Heading light eyebrow={t("servicesEyebrow")} title={t("servicesTitle")} lead={t("servicesLead")} />
        <ul className="mt-12 grid gap-x-12 md:grid-cols-2">
          {portals.map((p) => (
            <li key={p.id} className="border-t border-white/25">
              <Link href={p.href} className="group flex items-start justify-between gap-6 py-6">
                <span>
                  <span className="block text-[19px] font-semibold text-white">{loc(p.name, locale)}</span>
                  <span className="mt-1 block text-[13px] text-white/60">{loc(p.audience, locale)}</span>
                  <span className="mt-2 block text-[15px] leading-relaxed text-white/80">{loc(p.description, locale)}</span>
                </span>
                <span aria-hidden className="pt-1 text-white/70 transition-transform group-hover:translate-x-1 group-hover:text-white">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── News ───────────── */
export async function News({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const stories = news.filter((n) => n.kind === "news" || n.kind === "press").sort((a, b) => b.date.localeCompare(a.date));
  const [lead, ...rest] = stories;
  const notices = news.filter((n) => n.kind === "announcement").sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const leadImg = lead.image?.src ?? "/images/news-lead.jpg";
  const dl = (locales as readonly string[]).includes(locale) ? locale : "en";
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="container-gg">
        <Heading eyebrow={t("newsEyebrow")} title={t("newsTitle")} action={<ArrowLink href="/media/news">{t("allNews")}</ArrowLink>} />
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <article className="lg:col-span-5">
            <Link href={`/media/news/${lead.slug}`} className="group block">
              <div className="relative aspect-[3/2] overflow-hidden bg-paper">
                <Image src={leadImg} alt={lead.image ? loc(lead.image.alt, locale) : ""} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
              </div>
              <p className="mt-5 text-[13px] text-muted">
                {lead.category} · <time dateTime={lead.date}>{formatDate(lead.date, dl)}</time>
              </p>
              <h3 className="mt-2 text-[22px] leading-snug text-ink group-hover:text-primary">{loc(lead.title, locale)}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{loc(lead.excerpt, locale)}</p>
            </Link>
          </article>
          <ul className="lg:col-span-4">
            {rest.slice(0, 4).map((n) => (
              <li key={n.id} className="border-t border-rule-strong py-5 first:border-t-0 first:pt-0">
                <p className="text-[13px] text-muted">
                  <time dateTime={n.date}>{formatDate(n.date, dl)}</time> · {n.category}
                </p>
                <Link href={`/media/news/${n.slug}`} className="mt-1 block text-[17px] font-semibold leading-snug text-ink hover:text-primary">
                  {loc(n.title, locale)}
                </Link>
              </li>
            ))}
          </ul>
          <aside className="lg:col-span-3">
            <h3 className="border-b border-ink/80 pb-3 text-[15px] font-semibold">{t("notices")}</h3>
            <ul>
              {notices.map((n) => (
                <li key={n.id} className="border-b border-rule py-4">
                  <p className="text-[12.5px] text-muted">
                    <time dateTime={n.date}>{formatDate(n.date, dl)}</time>
                  </p>
                  <Link href={`/media/announcements`} className="mt-1 block text-[15px] leading-snug text-ink hover:text-primary">
                    {loc(n.title, locale)}
                  </Link>
                </li>
              ))}
            </ul>
            <ArrowLink href="/media/announcements" className="mt-5">
              {t("allNotices")}
            </ArrowLink>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Contact ───────────── */
export async function Contact({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("contact");
  return (
    <section className="bg-paper py-20 lg:py-28">
      <div className="container-gg grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-leaf">{t("contactEyebrow")}</p>
          <h2 className="mt-3 text-[clamp(28px,3vw,40px)]">{t("contactTitle")}</h2>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">{t("contactLead")}</p>
          <dl className="mt-8 grid gap-5 text-[15px] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-[13px] text-muted">{c("address")}</dt>
              <dd className="mt-1">{loc(contact.address, locale)}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-muted">{c("phone")}</dt>
              <dd className="tabular mt-1">
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-primary">
                  {contact.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-muted">{c("email")}</dt>
              <dd className="mt-1">
                <a href={`mailto:${contact.email}`} className="hover:text-primary">
                  {contact.email}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[13px] text-muted">{c("hours")}</dt>
              <dd className="mt-1">{loc(contact.hours, locale)}</dd>
            </div>
          </dl>
          <ul className="mt-8 border-t border-rule-strong">
            {departments.map((d) => (
              <li key={d.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule py-3 text-[14.5px]">
                <span className="font-medium">{loc(d.name, locale)}</span>
                <a href={`mailto:${d.email}`} className="text-muted hover:text-primary">
                  {d.email}
                </a>
              </li>
            ))}
          </ul>
          <Button asChild className="mt-8">
            <Link href="/contact">{t("writeToUs")}</Link>
          </Button>
        </div>
        <div className="relative min-h-[360px] overflow-hidden border border-rule lg:col-span-7">
          <ParkMap lat={contact.coordinates.lat} lng={contact.coordinates.lng} label={loc(contact.address, locale)} className="absolute inset-0" />
        </div>
      </div>
    </section>
  );
}
