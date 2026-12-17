import { setRequestLocale } from "next-intl/server";
import { Hero, ParkAtAGlance } from "@/components/home/hero-glance";
import { InvestmentOpportunities } from "@/components/home/investment";
import { LocationContact } from "@/components/home/location-contact";
import { Infrastructure, Sectors } from "@/components/home/sectors-infra";
import { DigitalServices, News } from "@/components/home/services-news";
import { Marketplace, Tenants } from "@/components/home/tenants-market";
import { WhyInvest } from "@/components/home/why-invest";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <ParkAtAGlance locale={locale} />
      <WhyInvest locale={locale} />
      <InvestmentOpportunities locale={locale} />
      <Sectors locale={locale} />
      <Infrastructure locale={locale} />
      <Tenants locale={locale} />
      <Marketplace locale={locale} />
      <DigitalServices locale={locale} />
      <News locale={locale} />
      <LocationContact locale={locale} />
    </>
  );
}
