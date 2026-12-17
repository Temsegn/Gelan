import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { SampleMark } from "@/components/shared/sample-mark";
import { PageHero } from "@/components/site/page-template";
import { advantages } from "@/mocks/data/park";
import { sheds } from "@/mocks/data/sheds";
import { sectors } from "@/mocks/data/sectors";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";

export const metadata = { title: "Invest in Gelan Gura" };

const paths = [
  ["Available factory sheds", "/investment/sheds", "Ready-built sheds by size, power and zone"],
  ["Land and facilities", "/investment/land", "Serviced plots for purpose-built factories"],
  ["Priority sectors", "/investment/priority-sectors", "Where the park focuses investment"],
  ["Incentives", "/investment/incentives", "As provided under national regulations"],
  ["Procedures", "/investment/procedures", "From inquiry to production, step by step"],
  ["Eligibility and requirements", "/investment/eligibility", "Who can invest and what to prepare"],
  ["Investor FAQ", "/investment/faq", "Answers to common questions"],
];

export default async function InvestmentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const avail = sheds.filter((s) => s.status === "available").length;
  return (
    <>
      <PageHero crumbs={[{ label: "Invest" }]} eyebrow="Invest" title="Establish your manufacturing operation in Gelan Gura" lead="Serviced land, ready-built factory sheds and one-stop support on the Addis Ababa–Adama industrial corridor." image={{ src: "/images/aerial.jpg", alt: "Addis Ababa", brief: "Aerial view of factory sheds and roads" }}>
        <div className="mt-8 flex flex-wrap gap-4">
          <Button asChild size="lg">
            <Link href="/investment/inquiry">Make an inquiry <span aria-hidden className="arrow">→</span></Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/investment/sheds">View available sheds</Link>
          </Button>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-gg grid gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5 lg:pr-10">
            <p className="eyebrow">Why Gelan Gura</p>
            <h2 className="mt-5 text-[36px] leading-tight">Built for manufacturers who need to move quickly</h2>
          </div>
          <ol className="border-t border-ink lg:col-span-7">
            {advantages.map((a, i) => (
              <li key={a.id} className="grid grid-cols-[56px_1fr] gap-4 border-b border-rule py-6">
                <span className="font-serif text-[20px] text-leaf tabular">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[19px] font-semibold">{loc(a.title, locale)}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{loc(a.body, locale)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-paper">
        <div className="container-gg grid gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <Photo src="/images/infra-sheds.jpg" alt="Factory sheds" brief="Row of vacant factory sheds" available={photoAvailable("/images/infra-sheds.jpg")} ratio="4/3" />
          </div>
          <div className="flex flex-col justify-center lg:col-span-5 lg:pl-10">
            <p className="eyebrow">Opportunities now</p>
            <p className="mt-6 font-serif text-[64px] leading-none tabular">{avail}</p>
            <p className="mt-3 text-[17px] text-ink-soft">factory sheds currently available in Phase I</p>
            <SampleMark label="Sample data" className="mt-3" />
            <ArrowLink href="/investment/sheds" className="mt-8">Browse available sheds</ArrowLink>
            <ArrowLink href="/infrastructure/layout" className="mt-3">Open the park layout</ArrowLink>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-gg grid gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <p className="eyebrow">Investor guide</p>
            <h2 className="mt-5 text-[32px] leading-tight">Everything you need to plan your investment</h2>
          </div>
          <ul className="border-t border-ink lg:col-span-8">
            {paths.map(([t, h, d]) => (
              <li key={h} className="border-b border-rule">
                <Link href={h} className="group grid gap-1 py-5 transition-colors hover:bg-paper md:grid-cols-[1fr_1.2fr_24px] md:items-center md:px-2">
                  <span className="text-[18px] font-medium group-hover:text-primary">{t}</span>
                  <span className="text-[14px] text-muted">{d}</span>
                  <span aria-hidden className="hidden text-primary md:block">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-ink text-white">
        <div className="container-gg grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-[12px] uppercase tracking-[0.14em] text-white/60">Priority sectors</p>
            <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
              {sectors.map((s) => (
                <li key={s.slug} className="border-b border-white/15">
                  <Link href={`/sectors/${s.slug}`} className="flex items-center justify-between py-4 text-[17px] hover:text-accent">
                    {loc(s.name, locale)} <span aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="font-serif text-[28px] leading-snug">Ready to discuss your project?</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Button asChild variant="accent" size="lg">
                <Link href="/investment/inquiry">Make an inquiry <span aria-hidden className="arrow">→</span></Link>
              </Button>
              <Button asChild variant="outline-light" size="lg">
                <Link href="/track">Track</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
