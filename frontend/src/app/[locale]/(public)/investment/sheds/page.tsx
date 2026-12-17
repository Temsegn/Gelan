import { setRequestLocale } from "next-intl/server";
import { SampleMark } from "@/components/shared/sample-mark";
import { PageHero } from "@/components/site/page-template";
import { ShedExplorer } from "@/components/site/shed-explorer";
import { ArrowLink } from "@/components/shared/arrow-link";
import { sheds } from "@/mocks/data/sheds";
import { sectors } from "@/mocks/data/sectors";
import { loc } from "@/lib/utils";

export const metadata = { title: "Available factory sheds" };

export default async function ShedsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const counts = { available: sheds.filter((s) => s.status === "available").length, total: sheds.length };
  return (
    <>
      <PageHero
        crumbs={[{ label: "Invest", href: "/investment" }, { label: "Available sheds" }]}
        eyebrow="Investment opportunities"
        title="Available factory sheds"
        lead="Ready-built Phase I factory sheds with power, water and wastewater connections. Filter by size, zone and sector suitability, then open a shed for specifications and to inquire."
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-4">
          <p className="text-[15px] text-ink-soft"><span className="font-serif text-[28px] font-semibold text-ink tabular">{counts.available}</span> of {counts.total} sheds available</p>
          <SampleMark label="Sample data — shed register pending verification" />
          <ArrowLink href="/infrastructure/layout">See them on the park layout</ArrowLink>
        </div>
      </PageHero>
      <section className="container-gg py-14 lg:py-20">
        <ShedExplorer sheds={sheds} sectorNames={Object.fromEntries(sectors.map((s) => [s.slug, loc(s.name, locale)]))} />
      </section>
    </>
  );
}
