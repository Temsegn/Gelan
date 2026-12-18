import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { PageHero } from "@/components/site/page-template";
import { MarketplaceDirectory } from "@/components/site/marketplace";
import { productExtras } from "./_extras";

export const metadata = { title: "B2B marketplace" };

export default async function MarketplacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero crumbs={[{ label: "Marketplace" }]} eyebrow="B2B marketplace" title="Products made in Gelan Gura" lead="Browse products from park manufacturers and send inquiries directly. Listings are submitted by companies and approved by the park before publication.">
        <div className="mt-8 flex flex-wrap gap-8">
          <ArrowLink href="/marketplace/b2b">B2B opportunities</ArrowLink>
          <ArrowLink href="/marketplace/export">Export linkages</ArrowLink>
          <ArrowLink href="/register?type=supplier">Register as a supplier</ArrowLink>
        </div>
      </PageHero>
      <section className="container-gg py-14 lg:py-14">
        <Suspense>
          <MarketplaceDirectory extras={productExtras(locale)} />
        </Suspense>
      </section>
    </>
  );
}
