import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/site/page-template";
import { ParkLayout } from "@/components/site/park-layout";
import { sheds } from "@/mocks/data/sheds";
import { tenants } from "@/mocks/data/content";

export const metadata = { title: "Park layout" };

export default async function LayoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero crumbs={[{ label: "Infrastructure", href: "/infrastructure" }, { label: "Park layout" }]} eyebrow="Infrastructure" title="Interactive park layout" lead="Select a shed to see its specifications and availability, or a facility to learn more. Use the status filters to focus on what is available now." />
      <section className="container-gg py-14 lg:py-20">
        <ParkLayout sheds={sheds} tenantNames={Object.fromEntries(tenants.map((t) => [t.id, t.name]))} />
      </section>
    </>
  );
}
