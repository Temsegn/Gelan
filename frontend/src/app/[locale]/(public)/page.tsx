import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { LocationSection, NewsEditorial, ServicesGateway } from "@/components/home/closing-sections";
import { MarketSection, TenantsSection } from "@/components/home/directory-sections";
import { Glance } from "@/components/home/glance";
import { HeroCinema, type HeroSlide } from "@/components/home/hero-cinema";
import { InfraSection } from "@/components/home/infra-section";
import { InvestmentSection } from "@/components/home/investment-section";
import { Overview } from "@/components/home/overview";
import { SectorsSection } from "@/components/home/sectors-section";
import { photoCredits } from "@/lib/photo-credits";

const heroSlides: { src: string; alt: string }[] = [
  { src: "/images/park-inauguration.jpg", alt: "Unveiling of the Gelan Gura Industrial Park inauguration plaque, with the park buildings behind" },
  { src: "/images/park-estate-walk.jpg", alt: "Officials and guests walking along an estate road between Gelan Gura Industrial Park buildings" },
];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const m = await getTranslations("meta");

  const slides: HeroSlide[] = heroSlides.map((s) => {
    const c = photoCredits[s.src];
    return { ...s, credit: c ? [c.caption, c.author, c.license].filter(Boolean).join(" · ") : undefined };
  });

  return (
    <>
      <HeroCinema
        slides={slides}
        t={{
          eyebrow: m("siteName"),
          lines: [t("heroLine1"), t("heroLine2"), t("heroLine3")].filter(Boolean),
          intro: t("heroIntro"),
          primary: t("heroPrimary"),
          secondary: t("heroDiscover"),
          location: t("heroLocation"),
          locationValue: t("heroLocationValue"),
          corridor: t("heroCorridor"),
          corridorValue: t("heroCorridorValue"),
          localTime: t("heroLocalTime"),
          scroll: t("heroScroll"),
          pause: t("heroPause"),
          play: t("heroPlay"),
          coordinates: "08°50′N · 38°49′E",
        }}
      />
      <Overview />
      <Glance locale={locale} />
      <InvestmentSection />
      <SectorsSection locale={locale} />
      <InfraSection locale={locale} />
      <TenantsSection locale={locale} />
      <MarketSection locale={locale} />
      <ServicesGateway locale={locale} />
      <NewsEditorial locale={locale} />
      <LocationSection locale={locale} />
    </>
  );
}
