import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/shared/photo";
import { SampleMark } from "@/components/shared/sample-mark";
import { StatusChip } from "@/components/shared/status-chip";
import { PageHero, RailCta, RailFacts, WithRail } from "@/components/site/page-template";
import { shedLabel, shedTone } from "@/components/site/shed-explorer";
import { getShed, sheds } from "@/mocks/data/sheds";
import { getSector } from "@/mocks/data/sectors";
import { tenants } from "@/mocks/data/content";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; code: string }> };

export function generateStaticParams() {
  return sheds.map((s) => ({ code: s.code }));
}

export async function generateMetadata({ params }: Props) {
  const { code } = await params;
  return { title: `Factory shed ${code.toUpperCase()}` };
}

export default async function ShedPage({ params }: Props) {
  const { locale, code } = await params;
  setRequestLocale(locale);
  const s = getShed(code);
  if (!s) notFound();
  const tenant = tenants.find((t) => t.id === s.tenantId);
  const similar = sheds.filter((x) => x.id !== s.id && x.status === "available" && Math.abs(x.areaSqm - s.areaSqm) <= 1700).slice(0, 4);
  const imgs = ["/images/infra-sheds.jpg", "/images/shed-interior.jpg", "/images/shed-loading.jpg"];

  return (
    <>
      <PageHero crumbs={[{ label: "Invest", href: "/investment" }, { label: "Available sheds", href: "/investment/sheds" }, { label: s.code }]} eyebrow={`Phase ${s.phase} · ${s.zone} Zone`} title={`Factory shed ${s.code}`}>
        <div className="mt-6 flex items-center gap-4">
          <StatusChip tone={shedTone[s.status]}>{shedLabel[s.status]}</StatusChip>
          <SampleMark label="Sample data" />
        </div>
      </PageHero>
      <WithRail
        rail={
          <>
            <RailFacts
              title="Specifications"
              items={[
                { label: "Floor area", value: `${s.areaSqm.toLocaleString("en")} m²` },
                { label: "Plot area", value: `${s.plotSqm.toLocaleString("en")} m²` },
                { label: "Clear height", value: `${s.heightM} m` },
                { label: "Power allocation", value: `${s.powerKva.toLocaleString("en")} kVA` },
                { label: "Crane-ready", value: s.craneReady ? "Yes" : "No" },
                { label: "Zone", value: s.zone },
              ]}
            />
            {s.status === "available" || s.status === "under-construction" ? (
              <RailCta title={`Inquire about ${s.code}`} body="Send an inquiry with your project details. The investment office replies within three working days." href={`/investment/inquiry?shed=${s.code}`} label="Inquire about this shed" />
            ) : (
              <RailCta title="This shed is not available" body="See other sheds that are available now, or register interest for future phases." href="/investment/sheds" label="View available sheds" />
            )}
          </>
        }
      >
        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-2">
            <Photo src={imgs[0]} alt={`Shed ${s.code} exterior`} brief="Shed exterior with loading bay" available={photoAvailable(imgs[0])} ratio="16/9" />
          </div>
          <Photo src={imgs[1]} alt="Shed interior" brief="Empty shed interior, columns and roof" available={photoAvailable(imgs[1])} ratio="4/3" />
          <Photo src={imgs[2]} alt="Loading area" brief="Loading dock and apron" available={photoAvailable(imgs[2])} ratio="4/3" />
        </div>

        <section className="mt-16">
          <h2 className="text-[28px]">Overview</h2>
          <div className="prose-cms mt-5">
            <p>
              Shed {s.code} is a {s.areaSqm >= 5000 ? "large-span" : "standard"} single-storey steel-frame factory building in the {s.zone} Zone of Phase {s.phase}, on a {s.plotSqm.toLocaleString("en")} m² plot with
              truck access and a dedicated loading area. It is connected to the park&apos;s power, water, wastewater and telecom networks.
            </p>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-[28px]">Suitable sectors</h2>
          <ul className="mt-6 border-t border-ink">
            {s.suitableFor.map((slug) => {
              const sec = getSector(slug);
              return sec ? (
                <li key={slug} className="border-b border-rule">
                  <Link href={`/sectors/${slug}`} className="flex items-center justify-between py-4 hover:text-primary">
                    <span className="text-[17px] font-medium">{loc(sec.name, locale)}</span>
                    <span aria-hidden className="text-primary">→</span>
                  </Link>
                </li>
              ) : null;
            })}
          </ul>
        </section>

        {tenant && (
          <section className="mt-14 border-l-2 border-primary bg-paper px-6 py-5">
            <p className="eyebrow">Current occupant</p>
            <Link href={`/tenants/${tenant.slug}`} className="mt-2 block font-serif text-[22px] font-semibold hover:text-primary">{tenant.name}</Link>
          </section>
        )}

        {similar.length > 0 && (
          <section className="mt-14">
            <h2 className="text-[28px]">Similar available sheds</h2>
            <ul className="mt-6 grid gap-px bg-rule sm:grid-cols-2">
              {similar.map((x) => (
                <li key={x.id} className="bg-white">
                  <Link href={`/investment/sheds/${x.code}`} className="flex items-baseline justify-between p-5 hover:bg-paper">
                    <span className="font-serif text-[22px] font-semibold">{x.code}</span>
                    <span className="text-[14px] text-muted tabular">{x.areaSqm.toLocaleString("en")} m² · {x.powerKva} kVA</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </WithRail>
    </>
  );
}
