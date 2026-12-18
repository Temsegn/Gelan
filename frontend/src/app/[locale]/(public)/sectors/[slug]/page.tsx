import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero, RailCta, RailNav, WithRail } from "@/components/site/page-template";
import { getSector, sectors } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";
import { products, tenants } from "@/mocks/data/content";
import { loc } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return sectors.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug, locale } = await params;
  const s = getSector(slug);
  return s ? { title: loc(s.name, locale), description: loc(s.summary, locale) } : {};
}

export default async function SectorPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const s = getSector(slug);
  if (!s) notFound();
  const companies = tenants.filter((t) => t.sector === s.slug);
  const fit = sheds.filter((x) => x.status === "available" && x.suitableFor.includes(s.slug));
  const prods = products.filter((p) => companies.some((c) => c.id === p.tenantId));

  return (
    <>
      <PageHero crumbs={[{ label: "Sectors", href: "/sectors" }, { label: loc(s.name, locale) }]} eyebrow={s.priority ? "Priority sector" : "Sector"} title={loc(s.name, locale)} lead={loc(s.summary, locale)} image={{ src: s.image.src, alt: loc(s.image.alt, locale), brief: s.image.brief }} />
      <WithRail
        rail={
          <>
            <RailNav title="Sectors" links={sectors.map((x) => ({ label: loc(x.name, locale), href: `/sectors/${x.slug}` }))} current={`/sectors/${s.slug}`} />
            <RailCta title={`Invest in ${loc(s.name, locale).split(" and ")[0].toLowerCase()}`} body="Tell us about your project and the space you need." href={`/investment/inquiry?sector=${s.slug}`} />
          </>
        }
      >
        <section>
          <h2 className="text-[clamp(22px,2.2vw,28px)]">Overview</h2>
          <div className="prose-cms mt-5"><p>{loc(s.overview, locale)}</p></div>
        </section>

        <section className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Typical activities</h2>
            <ul className="mt-5 border-t border-ink">
              {s.activities.map((a) => (
                <li key={a.en} className="border-b border-rule py-3 text-[15px]">{loc(a, locale)}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Facilities and requirements</h2>
            <ul className="mt-5 border-t border-ink">
              {s.requirements.map((a) => (
                <li key={a.en} className="border-b border-rule py-3 text-[15px]">{loc(a, locale)}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Suitable sheds available now</h2>
            <Link href="/investment/sheds" className="text-[14px] font-medium text-primary hover:underline">All sheds →</Link>
          </div>
          {fit.length ? (
            <table className="mt-5 w-full text-left text-[15px]">
              <tbody className="border-t border-ink">
                {fit.map((x) => (
                  <tr key={x.id} className="border-b border-rule hover:bg-paper">
                    <td className="py-3 font-serif text-[17px] font-semibold"><Link href={`/investment/sheds/${x.code}`} className="hover:text-primary">{x.code}</Link></td>
                    <td className="py-3 text-right tabular">{x.areaSqm.toLocaleString("en")} m²</td>
                    <td className="py-3 text-right tabular text-muted">{x.powerKva} kVA</td>
                    <td className="py-3 text-right text-muted">{x.zone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-5 text-[15px] text-muted">No suitable sheds available at present. Serviced land may be an option — <Link href="/investment/land" className="text-primary underline">see land and facilities</Link>.</p>
          )}
        </section>

        {companies.length > 0 && (
          <section className="mt-14">
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Companies in this sector</h2>
            <ul className="mt-5 grid gap-px bg-rule sm:grid-cols-2">
              {companies.map((c) => (
                <li key={c.id} className="bg-white">
                  <Link href={`/tenants/${c.slug}`} className="block p-5 hover:bg-paper">
                    <p className="text-[17px] font-semibold">{c.name}</p>
                    <p className="mt-1 text-[14px] text-muted">{loc(c.description, locale)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {prods.length > 0 && (
          <section className="mt-14">
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Products made here</h2>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
              {prods.map((p) => (
                <li key={p.id}><Link href={`/marketplace/${p.slug}`} className="link-draw text-[15px] text-primary">{loc(p.name, locale)}</Link></li>
              ))}
            </ul>
          </section>
        )}
      </WithRail>
    </>
  );
}
