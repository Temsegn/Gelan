import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-template";
import { portals } from "@/mocks/data/park";
import { loc } from "@/lib/utils";

export const metadata = { title: "Investor and resident company services" };

const services = [
  ["Business registration support", "/services/registration", "Investors", "Company registration through the Business Services Centre"],
  ["Licensing and permits", "/services/licensing", "Investors · Resident companies", "Investment, trade, construction, environmental and work permits"],
  ["Factory allocation", "/services/allocation", "Investors", "Transparent allocation of sheds and serviced land"],
  ["Utility connections", "/services/utilities", "Resident companies", "New connections, capacity changes and meters"],
  ["Construction and installation", "/services/construction", "Resident companies", "Fit-out, machinery installation and inspections"],
  ["Investment facilitation", "/services/facilitation", "Investors", "Site visits, information and agency coordination"],
  ["Business aftercare", "/services/aftercare", "Resident companies", "Account management, problem resolution and linkages"],
];

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero crumbs={[{ label: "Services" }]} eyebrow="Business Services Centre" title="Investor and resident company services" lead="One point of contact for registration, licensing, allocation, utilities and aftercare. Most services can be requested and tracked online.">
        <div className="btn-row mt-6">
          <Button asChild size="lg"><Link href="/services/request">Submit a service request <span aria-hidden className="arrow">→</span></Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/track">Track a request</Link></Button>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-gg">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-ink text-[12px] uppercase tracking-[0.08em] text-muted">
                <th className="py-3 font-medium">Service</th>
                <th className="hidden py-3 font-medium md:table-cell">What it covers</th>
                <th className="hidden py-3 font-medium sm:table-cell">For</th>
                <th className="py-3"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {services.map(([t, h, who, d]) => (
                <tr key={h} className="group border-b border-rule transition-colors hover:bg-paper">
                  <td className="py-5 pr-6"><Link href={h} className="text-[19px] font-serif font-semibold group-hover:text-primary">{t}</Link></td>
                  <td className="hidden py-5 pr-6 text-[15px] text-ink-soft md:table-cell">{d}</td>
                  <td className="hidden py-5 text-[13px] text-muted sm:table-cell">{who}</td>
                  <td className="py-5 text-right"><Link href={h} aria-label={t} className="arrow-nudge text-primary"><span className="arrow">→</span></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section bg-paper">
        <div className="container-gg grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Digital services</p>
            <h2 className="mt-5 text-[clamp(24px,2.4vw,32px)] leading-tight">Use the portals for everything you can do online</h2>
          </div>
          <ul className="grid gap-px bg-rule sm:grid-cols-2 lg:col-span-8">
            {portals.map((p) => (
              <li key={p.id} className="bg-paper">
                <Link href={p.href} className="group block h-full bg-white p-6 transition-colors hover:bg-paper">
                  <p className="text-[12px] uppercase tracking-[0.08em] text-muted">{loc(p.audience, locale)}</p>
                  <p className="mt-2 font-serif text-[clamp(18px,1.6vw,22px)] font-semibold group-hover:text-primary">{loc(p.name, locale)}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">{loc(p.description, locale)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
