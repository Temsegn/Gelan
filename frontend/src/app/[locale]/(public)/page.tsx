import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { About, Contact, Hero, Infrastructure, Investment, News, Sectors, Services, TenantsAndProducts } from "@/components/home/home-sections";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
      <Hero />
      <About locale={locale} />
      <Investment />
      <Sectors locale={locale} />
      <Infrastructure locale={locale} />
      <TenantsAndProducts locale={locale} />
      <Services locale={locale} />
      <News locale={locale} />
      <Contact locale={locale} />
    </>
  );
}
