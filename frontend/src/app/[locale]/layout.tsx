import type { Metadata } from "next";
import { Geist_Mono, Inter, Manrope, Noto_Sans_Ethiopic } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { localeMeta, routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { PageTranslator } from "@/components/shared/page-translator";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/** Display face: a contemporary grotesk with institutional weight. */
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
/** Survey labels: coordinates, section indices, technical readouts. */
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const notoSansEthiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-noto-sans-ethiopic", display: "swap", preload: false });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(base),
    title: { default: `${t("siteName")} — ${t("tagline")}`, template: `%s — ${t("siteName")}` },
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])),
    },
    openGraph: { type: "website", siteName: t("siteName"), locale, title: t("siteName"), description: t("description") },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const meta = localeMeta[locale as Locale];

  return (
    <html
      lang={locale}
      dir={meta.dir}
      className={cn(inter.variable, manrope.variable, geistMono.variable, notoSansEthiopic.variable)}
    >
      <body>
        <NextIntlClientProvider>
          {children}
          {locale !== "en" && <PageTranslator locale={locale} />}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
