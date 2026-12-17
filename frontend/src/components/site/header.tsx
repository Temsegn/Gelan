import { getLocale, getTranslations } from "next-intl/server";
import { mainNav } from "@/lib/nav";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";
import { contact } from "@/mocks/data/park";
import { SiteHeader, type ResolvedNavItem } from "./site-header";

export async function Header() {
  const locale = await getLocale();
  const t = await getTranslations("common");
  const m = await getTranslations("meta");

  const nav: ResolvedNavItem[] = mainNav.map((n) => ({
    id: n.id,
    label: loc(n.label, locale),
    href: n.href,
    secondary: n.secondary,
    utility: n.utility,
    groups: n.groups.map((g) => ({
      title: loc(g.title, locale),
      links: g.links.map((l) => ({ label: loc(l.label, locale), href: l.href, desc: l.desc && loc(l.desc, locale) })),
    })),
    featured: n.featured && {
      title: loc(n.featured.title, locale),
      body: loc(n.featured.body, locale),
      href: n.featured.href,
      image: n.featured.image,
      brief: n.featured.brief,
      available: photoAvailable(n.featured.image),
    },
  }));

  return (
    <SiteHeader
      nav={nav}
      t={{
        siteName: m("siteName"),
        skip: t("skipToContent"),
        search: t("search"),
        searchPlaceholder: t("searchPlaceholder"),
        investorPortal: t("investorPortal"),
        tenantPortal: t("tenantPortal"),
        employeePortal: t("employeePortal"),
        signIn: t("signIn"),
        helpdesk: t("helpdesk"),
        contact: t("contact"),
        menu: t("menu"),
        close: t("close"),
        back: t("back"),
        language: t("language"),
        placeholderPhoto: t("placeholderPhoto"),
        phone: contact.phone,
      }}
    />
  );
}
