import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LeafMark } from "@/components/shared/leaf-mark";
import { loc } from "@/lib/utils";
import { contact, portals } from "@/mocks/data/park";
import { Logo } from "./logo";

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
        ["Tenant Directory", "/tenants"],
        ["News and Media", "/media"],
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
    <footer className="relative isolate overflow-hidden bg-primary text-white/75">
      <LeafMark tone="dark" className="absolute -bottom-24 -right-16 -z-10 w-[340px] opacity-25" />
      <div className="container-gg grid gap-14 py-20 lg:grid-cols-12">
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
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-lime">{c.title}</p>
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
      <div className="border-t border-white/10">
        <div className="container-gg flex flex-col gap-4 py-6 text-[13px] md:flex-row md:items-center md:justify-between">
          <p>{t("rights", { year: new Date().getFullYear() })}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link href="/privacy" className="hover:text-white">{t("privacy")}</Link></li>
            <li><Link href="/terms" className="hover:text-white">{t("terms")}</Link></li>
            <li><Link href="/accessibility" className="hover:text-white">{t("accessibility")}</Link></li>
            <li><Link href="/sitemap.xml" className="hover:text-white">{t("sitemap")}</Link></li>
          </ul>
          <ul className="flex gap-5" aria-label="Social media">
            {["Facebook", "LinkedIn", "X", "YouTube", "Telegram"].map((s) => (
              <li key={s}><a href="#" className="hover:text-white">{s}</a></li>
            ))}
          </ul>
        </div>
        <p className="container-gg pb-6 text-[12px] text-white/40">{t("demoNotice")} <Link href="/demo" className="text-white/70 underline underline-offset-2 hover:text-white">Explore all features →</Link> · <Link href="/credits" className="text-white/70 underline underline-offset-2 hover:text-white">Photo credits</Link></p>
      </div>
    </footer>
  );
}
