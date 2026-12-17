import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ContentPageView, getContentPage } from "@/components/site/content-page";

type Props = { params: Promise<{ locale: string; slug: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getContentPage(slug.join("/"));
  return page ? { title: page.title, description: page.lead } : {};
}

export default async function ContentRoute({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const path = slug.join("/");
  const page = getContentPage(path);
  if (!page) notFound();
  return <ContentPageView path={path} page={page} locale={locale} />;
}
