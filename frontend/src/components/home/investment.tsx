import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { SampleMark } from "@/components/shared/sample-mark";
import { SectionHeader } from "@/components/shared/section-header";
import { StatusChip } from "@/components/shared/status-chip";
import { photoAvailable } from "@/lib/photos.server";
import { cn, formatNumber, loc } from "@/lib/utils";
import { sheds } from "@/mocks/data/sheds";
import { getSector } from "@/mocks/data/sectors";

/** Featured shed (image + spec list) beside a compact table of available sheds. */
export async function InvestmentOpportunities({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const s = await getTranslations("shed");
  const c = await getTranslations("common");

  const available = sheds.filter((x) => x.status === "available");
  const featured = available.find((x) => x.craneReady) ?? available[0];
  const rest = available.filter((x) => x.id !== featured.id).slice(0, 6);
  const img = "/images/infra-sheds.jpg";

  return (
    <section className="section">
      <div className="container-gg">
        <SectionHeader
          index="02"
          eyebrow={t("investEyebrow")}
          title={t("investTitle")}
          lead={t("investLead")}
          action={<SampleMark label={c("sampleData")} />}
        />

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-6">
          {/* Featured shed */}
          <article className="group lg:col-span-7 lg:pr-8">
            <Link href={`/investment/sheds/${featured.code}`} className="block">
              <Photo src={img} alt={`Shed ${featured.code}`} brief="Exterior of a vacant factory shed" available={photoAvailable(img)} ratio="16/9" placeholderLabel={c("placeholderPhoto")} />
            </Link>
            <div className="mt-6 flex items-baseline justify-between gap-4">
              <div>
                <p className="eyebrow">{t("featuredShed")}</p>
                <h3 className="mt-2 text-[28px]">
                  {s("code")} {featured.code}
                </h3>
              </div>
              <StatusChip tone="success">{s("status_available")}</StatusChip>
            </div>
            <dl className="mt-6 grid grid-cols-2 border-t border-rule sm:grid-cols-4">
              {[
                [s("area"), `${formatNumber(featured.areaSqm)} m²`],
                [s("height"), `${featured.heightM} m`],
                [s("power"), `${formatNumber(featured.powerKva)} kVA`],
                [s("zone"), `${featured.zone} · ${s("phase")} ${featured.phase}`],
              ].map(([k, v], i) => (
                <div key={k} className={cn("border-b border-rule py-4 pr-4", i % 2 === 1 && "border-l pl-4", i === 2 && "sm:border-l sm:pl-4")}>
                  <dt className="text-[12px] uppercase tracking-[0.12em] text-subtle">{k}</dt>
                  <dd className="mt-1 text-[17px] font-medium tabular">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-[15px] text-muted">
              {featured.suitableFor.map((slug) => loc(getSector(slug)?.name, locale)).join(" · ")}
            </p>
          </article>

          {/* Compact table */}
          <div className="lg:col-span-5">
            <table className="w-full border-t border-ink text-left text-[15px]">
              <caption className="sr-only">{t("investTitle")}</caption>
              <thead>
                <tr className="border-b border-rule text-[12px] uppercase tracking-[0.12em] text-subtle">
                  <th scope="col" className="py-3 font-medium">{s("code")}</th>
                  <th scope="col" className="py-3 text-right font-medium">{s("area")}</th>
                  <th scope="col" className="py-3 text-right font-medium">{s("power")}</th>
                  <th scope="col" className="py-3 pl-4 text-right font-medium"><span className="sr-only">{s("zone")}</span></th>
                </tr>
              </thead>
              <tbody className="tabular">
                {rest.map((x) => (
                  <tr key={x.id} className="group/row border-b border-rule transition-colors hover:bg-paper">
                    <th scope="row" className="py-3.5 font-medium">
                      <Link href={`/investment/sheds/${x.code}`} className="link-draw">{x.code}</Link>
                    </th>
                    <td className="py-3.5 text-right">{formatNumber(x.areaSqm)} m²</td>
                    <td className="py-3.5 text-right">{formatNumber(x.powerKva)} kVA</td>
                    <td className="py-3.5 pl-4 text-right text-muted">
                      <span aria-hidden className="inline-block transition-transform group-hover/row:translate-x-1">→</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-8 flex flex-col gap-5">
              <ArrowLink href="/investment/sheds">{t("viewAllSheds")}</ArrowLink>
              <Button asChild variant="ink" size="lg" className="self-start">
                <Link href="/investment/inquiry">
                  {t("submitInquiry")} <span aria-hidden className="arrow">→</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
