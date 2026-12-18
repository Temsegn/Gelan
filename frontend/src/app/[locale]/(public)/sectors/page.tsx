import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/shared/photo";
import { StatusChip } from "@/components/shared/status-chip";
import { PageHero } from "@/components/site/page-template";
import { sectors } from "@/mocks/data/sectors";
import { tenants } from "@/mocks/data/content";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";

export const metadata = { title: "Investment sectors" };

export default async function SectorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [lead, ...rest] = sectors;
  return (
    <>
      <PageHero crumbs={[{ label: "Sectors" }]} eyebrow="Sectors" title="Industries the park is built for" lead="The park prioritises manufacturing that uses its infrastructure well and adds value, employment and exports. Each sector page sets out activities, facilities and requirements." />
      <section className="container-gg py-16 lg:py-20">
        <Link href={`/sectors/${lead.slug}`} className="group grid gap-8 border-b border-rule pb-14 lg:grid-cols-12 lg:gap-6">
          <div className="img-frame lg:col-span-7">
            <Photo src={lead.image.src} alt={loc(lead.image.alt, locale)} brief={lead.image.brief} available={photoAvailable(lead.image.src)} ratio="16/9" />
          </div>
          <div className="flex flex-col justify-center lg:col-span-5 lg:pl-10">
            <p className="eyebrow">01 · Priority sector</p>
            <h2 className="mt-4 text-[clamp(25px,2.5vw,34px)] leading-tight group-hover:text-primary">{loc(lead.name, locale)}</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">{loc(lead.summary, locale)}</p>
            <p className="mt-6 text-[14px] text-muted">{tenants.filter((t) => t.sector === lead.slug).length} companies operating in the park</p>
          </div>
        </Link>
        <ul>
          {rest.map((s, i) => (
            <li key={s.slug} className="border-b border-rule">
              <Link href={`/sectors/${s.slug}`} className="group grid items-center gap-3 py-7 transition-colors hover:bg-paper md:grid-cols-[72px_1.1fr_1.4fr_auto_24px] md:gap-6 md:px-2">
                <span className="font-serif text-[20px] text-leaf tabular">{String(i + 2).padStart(2, "0")}</span>
                <span className="text-[clamp(18px,1.6vw,22px)] font-serif font-semibold leading-snug group-hover:text-primary">{loc(s.name, locale)}</span>
                <span className="text-[15px] text-ink-soft">{loc(s.summary, locale)}</span>
                <span>{s.priority && <StatusChip tone="success">Priority</StatusChip>}</span>
                <span aria-hidden className="arrow-nudge hidden text-primary md:block"><span className="arrow">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
