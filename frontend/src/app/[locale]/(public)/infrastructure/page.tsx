import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { SampleMark } from "@/components/shared/sample-mark";
import { PageHero } from "@/components/site/page-template";
import { infrastructure } from "@/mocks/data/content";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";

export const metadata = { title: "Infrastructure and facilities" };

export default async function InfrastructurePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero crumbs={[{ label: "Infrastructure" }]} eyebrow="Infrastructure" title="Infrastructure ready for production" lead="Factory sheds, power, water, roads, wastewater treatment, telecom and security, planned and maintained by the park." image={{ src: "/images/infra-band.jpg", alt: "Park infrastructure", brief: "Wide view: sheds, roads and utility lines" }}>
        <div className="mt-8 flex flex-wrap gap-8">
          <ArrowLink href="/infrastructure/layout">Interactive park layout</ArrowLink>
          <ArrowLink href="/infrastructure/development-plan">Development plan</ArrowLink>
          <ArrowLink href="/infrastructure/gallery">Photo gallery</ArrowLink>
        </div>
      </PageHero>
      <section className="container-gg py-16 lg:py-20">
        <div className="mb-8 flex justify-end"><SampleMark label="Specifications pending verification" /></div>
        <ul className="border-t border-ink">
          {infrastructure.map((it, i) => (
            <li key={it.slug} className="border-b border-rule">
              <Link href={`/infrastructure/${it.slug}`} className="group grid gap-6 py-8 md:grid-cols-12 md:items-center">
                <div className="img-frame md:col-span-3">
                  <Photo src={it.image.src} alt={loc(it.image.alt, locale)} brief={it.image.brief} available={photoAvailable(it.image.src)} ratio="4/3" sizes="(min-width: 768px) 25vw, 100vw" />
                </div>
                <div className="md:col-span-5 md:pl-6">
                  <p className="eyebrow">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-3 text-[26px] leading-tight group-hover:text-primary">{loc(it.name, locale)}</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{loc(it.summary, locale)}</p>
                </div>
                <dl className="md:col-span-4 md:pl-6">
                  {it.specs.map((sp) => (
                    <div key={sp.label.en} className="flex justify-between gap-4 border-b border-rule py-2 text-[14px] last:border-0">
                      <dt className="text-muted">{loc(sp.label, locale)}</dt>
                      <dd className="text-right font-medium tabular">{sp.value}</dd>
                    </div>
                  ))}
                </dl>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
