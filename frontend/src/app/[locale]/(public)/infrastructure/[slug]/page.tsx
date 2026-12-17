import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Photo } from "@/components/shared/photo";
import { SampleMark } from "@/components/shared/sample-mark";
import { ContentPageView, getContentPage } from "@/components/site/content-page";
import { PageHero, RailCta, RailNav, WithRail, sectionLinks } from "@/components/site/page-template";
import { infrastructure } from "@/mocks/data/content";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug, locale } = await params;
  const it = infrastructure.find((x) => x.slug === slug);
  if (it) return { title: loc(it.name, locale) };
  const p = getContentPage(`infrastructure/${slug}`);
  return p ? { title: p.title } : {};
}

const detail: Record<string, string[]> = {
  power: ["Power is supplied from the national grid through the park's substation and distributed on a medium-voltage network to each shed and plot.", "Tenants request new connections or capacity changes through the Tenant Portal. Planned maintenance is announced in advance."],
  water: ["Industrial and domestic water is supplied through a treated water network with on-site storage.", "Consumption is metered per tenant."],
  roads: ["Internal roads are asphalt and designed for heavy goods vehicles, with turning space at each shed.", "The park connects to the national road network toward Addis Ababa and the Djibouti corridor."],
  wastewater: ["A central effluent treatment plant receives wastewater from tenants. Tenants with high-strength effluent may be required to pre-treat on site.", "Discharge standards follow national environmental regulations."],
  telecom: ["Fibre connectivity is available to tenant facilities through licensed operators."],
  buildings: ["Sheds are single-storey steel-frame buildings with concrete floors, loading doors and office space, delivered ready for fit-out."],
  security: ["The park is fenced, with controlled gates and security patrols. Fire hydrants are provided across the internal road network."],
  "common-facilities": ["The administration building houses the park management and the one-stop service centre, where investors and tenants access government services."],
};

export default async function InfraDetail({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const it = infrastructure.find((x) => x.slug === slug);
  if (!it) {
    const page = getContentPage(`infrastructure/${slug}`);
    if (!page) notFound();
    return <ContentPageView path={`infrastructure/${slug}`} page={page} locale={locale} />;
  }
  const section = sectionLinks(`/infrastructure/${slug}`, locale);
  return (
    <>
      <PageHero crumbs={[{ label: "Infrastructure", href: "/infrastructure" }, { label: loc(it.name, locale) }]} eyebrow="Infrastructure" title={loc(it.name, locale)} lead={loc(it.summary, locale)} />
      <WithRail
        rail={
          <>
            {section && <RailNav title={section.title} links={section.links} current={`/infrastructure/${slug}`} />}
            <RailCta title="Tenant service request" body="Tenants can request connections, capacity changes and maintenance online." href="/portal/tenant/requests/new" label="Submit a request" />
          </>
        }
      >
        <Photo src={it.image.src} alt={loc(it.image.alt, locale)} brief={it.image.brief} available={photoAvailable(it.image.src)} ratio="16/9" />
        <div className="prose-cms mt-12">
          {(detail[it.slug] ?? []).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-[26px]">Specifications</h2>
            <SampleMark label="Pending verification" />
          </div>
          <table className="mt-5 w-full text-left text-[15px]">
            <tbody className="border-t border-ink">
              {it.specs.map((sp) => (
                <tr key={sp.label.en} className="border-b border-rule">
                  <th scope="row" className="w-1/2 py-3.5 font-normal text-muted">{loc(sp.label, locale)}</th>
                  <td className="py-3.5 font-medium tabular">{sp.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </WithRail>
    </>
  );
}
