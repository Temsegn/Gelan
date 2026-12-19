import { setRequestLocale } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { PageHero } from "@/components/site/page-template";
import { DirectoryFilter } from "@/components/site/directory-filter";
import { products, tenants } from "@/mocks/data/content";
import { getSector, sectors } from "@/mocks/data/sectors";
import { loc } from "@/lib/utils";

export const metadata = { title: "Company directory" };

export default async function TenantsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const entries = tenants
    .filter((t) => t.approved)
    .map((t) => ({
      href: `/tenants/${t.slug}`,
      title: t.name,
      meta: `${loc(getSector(t.sector)?.name, locale).split(" and ")[0]} · Shed ${t.shedCode ?? "—"} · Since ${t.since}`,
      body: loc(t.description, locale),
      group: t.sector,
      tags: products.filter((p) => p.tenantId === t.id).map((p) => loc(p.name, locale)),
    }));
  return (
    <>
      <PageHero crumbs={[{ label: "Resident companies" }]} eyebrow="Resident companies" title="Companies operating in the park" lead="Manufacturers in Gelan Gura, with their activities and products. Company names in this demo are fictional placeholders.">
        <div className="mt-8 flex flex-wrap gap-8">
          <ArrowLink href="/tenants/activities">Manufacturing activities</ArrowLink>
          <ArrowLink href="/tenants/guidelines">Park operating guidelines</ArrowLink>
          <ArrowLink href="/register?type=tenant">Register your company</ArrowLink>
        </div>
      </PageHero>
      <section className="container-gg py-14 lg:py-14">
        <DirectoryFilter entries={entries} groups={sectors.map((s) => [s.slug, loc(s.name, locale)])} groupLabel="Sector" placeholder="Search companies or products" />
      </section>
    </>
  );
}
