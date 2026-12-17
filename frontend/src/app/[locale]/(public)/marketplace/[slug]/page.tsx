import { setRequestLocale } from "next-intl/server";
import { ContentPageView, getContentPage } from "@/components/site/content-page";
import { ProductDetail } from "@/components/site/marketplace";
import { products } from "@/mocks/data/content";
import { loc } from "@/lib/utils";
import { productExtras } from "../_extras";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug, locale } = await params;
  const p = products.find((x) => x.slug === slug);
  return { title: p ? loc(p.name, locale) : (getContentPage(`marketplace/${slug}`)?.title ?? "Product") };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const page = getContentPage(`marketplace/${slug}`);
  if (page) return <ContentPageView path={`marketplace/${slug}`} page={page} locale={locale} />;
  return <ProductDetail slug={slug} extra={productExtras(locale)[slug]} />;
}
