import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localeMeta, locales } from "@/i18n/routing";
import { loc } from "@/lib/utils";
import { contact, portals } from "@/mocks/data/park";
import { Logo } from "./logo";

/** Institutional footer: closing invitation, navigation, languages, legal, and a full-width wordmark. */
export async function Footer() {
  const locale = await getLocale();
  const t = await getTranslations("footer");
  const m = await getTranslations("meta");

  const columns: { title: string; links: [string, string][] }[] = [
    {
      title: t("explore"),
      links: [
        ["About the Park", "/about"],
        ["Infrastructure", "/infrastructure"],
        ["Industrial Sectors", "/sectors"],
        ["Company Directory", "/tenants"],
        ["News and Resources", "/media"],
      ],
    },
    {
      title: t("investors"),
      links: [
        ["Why Invest", "/investment"],
        ["Available Factory Sheds", "/investment/sheds"],
        ["Investment Procedures", "/investment/procedures"],
        ["Submit an Inquiry", "/investment/inquiry"],
        ["Track an Application", "/track"],
      ],
    },
    {
      title: t("services"),
      links: portals.map((p) => [loc(p.name, locale), p.href] as [string, string]),
    },
    {
      title: t("institution"),
      links: [
        ["Contact Us", "/contact"],
        ["Tenders and Procurement", "/media/tenders"],
        ["Publications", "/media/publications"],
        ["Feedback and Complaints", "/helpdesk"],
      ],
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#071f13] text-white/70">
      {/* Closing invitation */}
      <div className="border-b border-white/10">
        <div className="container-gg grid gap-8 py-12 md:py-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="survey text-accent">{t("ctaKicker")}</p>
            <p className="display-lg mt-5 text-[clamp(26px,2.8vw,40px)] text-white">{t("ctaTitle")}</p>
          </div>
          <div className="btn-row lg:col-span-5 lg:justify-end">
            <Link href="/investment/inquiry" className="arrow-nudge inline-flex h-11 items-center justify-center gap-2 bg-accent px-6 text-[14px] md:h-12 md:text-[15px] font-semibold text-ink transition-colors hover:bg-white">
              {t("ctaPrimary")} <span aria-hidden className="arrow">→</span>
            </Link>
            <Link href="/contact" className="inline-flex h-11 items-center justify-center border border-white/30 px-6 text-[14px] md:h-12 md:text-[15px] font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-ink">
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </div>

      <div className="container-gg grid gap-10 py-12 lg:grid-cols-12 lg:py-14">
        <div className="lg:col-span-4">
          <Logo name={m("siteName")} light />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed">{t("statement")}</p>
          <address className="mt-8 space-y-1 text-[14px] not-italic">
            <p>{loc(contact.address, locale)}</p>
            <p className="tabular">{contact.phone}</p>
            <p>{contact.email}</p>
          </address>
        </div>
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:col-span-8">
          {columns.map((c) => (
            <div key={c.title}>
              <p className="survey text-lime">{c.title}</p>
              <ul className="mt-5 space-y-2.5 text-[14px]">
                {c.links.map(([label, href]) => (
                  <li key={href + label}>
                    <Link href={href} className="link-draw hover:text-white">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div className="container-gg">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 py-5 text-[13px]">
          <span className="survey text-white/40">{t("languages")}</span>
          {locales.map((l) => (
            <Link key={l} href="/" locale={l} lang={l} className={l === locale ? "text-white" : "hover:text-white"} aria-current={l === locale ? "true" : undefined}>
              {localeMeta[l].native}
            </Link>
          ))}
        </div>
      </div>

      {/* Wordmark */}
      <div aria-hidden className="container-gg select-none pt-4">
        <p className="display-xl whitespace-nowrap text-[clamp(48px,10vw,150px)] leading-[0.8] text-white/[0.06]">Gelan Gura</p>
      </div>

      <div className="border-t border-white/10">
        <div className="container-gg flex flex-col gap-4 py-6 text-[13px] md:flex-row md:items-center md:justify-between">
          <p>{t("rights", { year: new Date().getFullYear() })}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link href="/privacy" className="hover:text-white">{t("privacy")}</Link></li>
            <li><Link href="/terms" className="hover:text-white">{t("terms")}</Link></li>
            <li><Link href="/accessibility" className="hover:text-white">{t("accessibility")}</Link></li>
            <li><Link href="/credits" className="hover:text-white">{t("credits")}</Link></li>
            <li><Link href="/sitemap.xml" className="hover:text-white">{t("sitemap")}</Link></li>
          </ul>
          <ul className="flex gap-5" aria-label="Social media">
            {["Facebook", "LinkedIn", "X", "YouTube", "Telegram"].map((s) => (
              <li key={s}><a href="#" className="hover:text-white">{s}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
