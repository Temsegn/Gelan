import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/shared/photo";
import { ContentPageView, getContentPage } from "@/components/site/content-page";
import { PageHero, RailFacts, WithRail } from "@/components/site/page-template";
import { B2BInquiryForm } from "@/components/site/b2b-inquiry";

/** Demo seed: the user account that receives a company's marketplace inquiries. */
const supplierIdForTenant = (tenantId: string, index: number) => (tenantId === "t-1" ? "u-tenant" : tenantId === "t-6" ? "u-supplier" : `x-ten-${index}`);
import { products, tenants } from "@/mocks/data/content";
import { getSector } from "@/mocks/data/sectors";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const t = tenants.find((x) => x.slug === slug);
  return { title: t?.name ?? getContentPage(`tenants/${slug}`)?.title };
}

export default async function TenantPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const idx = tenants.findIndex((x) => x.slug === slug);
  if (idx < 0) {
    const page = getContentPage(`tenants/${slug}`);
    if (!page) notFound();
    return <ContentPageView path={`tenants/${slug}`} page={page} locale={locale} />;
  }
  const t = tenants[idx];
  const sector = getSector(t.sector);
  const prods = products.filter((p) => p.tenantId === t.id);
  const own = `/images/tenant-${t.slug}.jpg`;
  const img = photoAvailable(own) ? own : (sector?.image.src ?? own);

  return (
    <>
      <PageHero crumbs={[{ label: "Resident companies", href: "/tenants" }, { label: t.name }]} eyebrow={loc(sector?.name, locale)} title={t.name} lead={loc(t.description, locale)} />
      <WithRail
        rail={
          <>
            <RailFacts
              title="Company"
              items={[
                { label: "Sector", value: <Link href={`/sectors/${t.sector}`} className="text-primary hover:underline">{loc(sector?.name, locale).split(" and ")[0]}</Link> },
                { label: "Facility", value: t.shedCode ? <Link href={`/investment/sheds/${t.shedCode}`} className="text-primary hover:underline">Shed {t.shedCode}</Link> : "—" },
                { label: "In the park since", value: t.since },
                { label: "Employees", value: t.employeesBand ?? "—" },
                { label: "Country of origin", value: t.country },
              ]}
            />
            <B2BInquiryForm counterpartId={supplierIdForTenant(t.id, idx)} company={t.name} />
          </>
        }
      >
        <Photo src={img} alt={`${t.name} production`} brief={`${t.name}: production floor (supplied by resident company)`} available={photoAvailable(img)} ratio="16/9" />
        <section className="mt-12">
          <h2 className="text-[clamp(22px,2.2vw,28px)]">About the company</h2>
          <div className="prose-cms mt-5">
            <p>{loc(t.description, locale)} The company operates from {t.shedCode ? `shed ${t.shedCode}` : "the park"} and has been a resident company since {t.since}.</p>
            <p>Profile content is supplied and maintained by the company through the Company Portal and approved by Resident Company Services before publication.</p>
          </div>
        </section>
        <section className="mt-12">
          <h2 className="text-[clamp(22px,2.2vw,28px)]">Products</h2>
          {prods.length ? (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {prods.map((p) => (
                <li key={p.id}>
                  <Link href={`/marketplace/${p.slug}`} className="group block">
                    <Photo src={p.image.src} alt={loc(p.image.alt, locale)} brief={p.image.brief} available={photoAvailable(p.image.src)} ratio="4/3" />
                    <p className="mt-3 text-[12px] uppercase tracking-[0.1em] text-subtle">{p.category}</p>
                    <p className="mt-1 font-serif text-[20px] font-semibold group-hover:text-primary">{loc(p.name, locale)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-muted">No products listed yet.</p>
          )}
        </section>
        <section className="mt-12 border-t border-rule pt-8">
          <h2 className="text-[20px]">Contact</h2>
          <p className="mt-3 text-[15px] text-ink-soft">Use the inquiry form to contact {t.name}. Direct contact details are shared once the company approves publication.</p>
        </section>
      </WithRail>
    </>
  );
}
