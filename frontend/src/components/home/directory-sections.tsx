import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LineReveal } from "@/components/motion/primitives";
import { loc } from "@/lib/utils";
import { products, tenants } from "@/mocks/data/content";
import { getSector } from "@/mocks/data/sectors";
import { SectionMark } from "./section-mark";
import { TenantDirectory } from "./tenant-directory";
import { TradeDirectory } from "./trade-directory";

const sectorImage: Record<string, string> = {
  "agro-processing": "/images/product-milk.jpg",
  "light-manufacturing": "/images/sector-light-gg.jpg",
  "assembly-engineering": "/images/sector-assembly-gg.jpg",
  "construction-materials": "/images/sector-construction.jpg",
};

/** 08 — Tenants and manufacturers. */
export async function TenantsSection({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const approved = tenants.filter((x) => x.approved);

  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="container-gg">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionMark index="06" label={t("tenantsEyebrow")} />
            <LineReveal as="h2" lines={[t("tenantsTitle")]} className="display-lg mt-8 text-[clamp(28px,3vw,44px)] text-primary" />
          </div>
          <div className="flex flex-col justify-end gap-6 lg:col-span-4 lg:col-start-9">
            <p className="text-[17px] leading-relaxed text-ink-soft">{t("tenantsLead")}</p>
            <Link href="/tenants" className="arrow-nudge inline-flex items-center gap-2 self-start border-b border-ink pb-1 text-[15px] font-semibold hover:border-primary hover:text-primary">
              {t("tenantDirectory")} <span aria-hidden className="arrow">→</span>
            </Link>
          </div>
        </div>
        <div className="mt-10">
          <TenantDirectory
            cols={{ company: t("col_company"), activity: t("col_activity"), sector: t("col_sector"), shed: t("col_shed"), since: t("col_since") }}
            rows={approved.map((x) => ({
              slug: x.slug,
              name: x.name,
              activity: loc(x.description, locale),
              sector: loc(getSector(x.sector)?.name, locale),
              shed: x.shedCode,
              since: x.since,
              workforce: x.employeesBand,
              image: sectorImage[x.sector] ?? "/images/infra-sheds-gg.jpg",
            }))}
          />
        </div>
      </div>
    </section>
  );
}

/** 09 — Products and B2B marketplace, as a trade directory. */
export async function MarketSection({ locale }: { locale: string }) {
  const t = await getTranslations("home");

  return (
    <section className="bg-ink py-16 text-white lg:py-24">
      <div className="container-gg">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionMark index="07" label={t("marketEyebrow")} light />
            <LineReveal as="h2" lines={[t("marketTitle")]} className="display-lg mt-8 text-[clamp(28px,3vw,44px)] !text-white" />
            <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-white/70">{t("marketLead")}</p>
          </div>
          <div className="grid content-end gap-px self-end bg-white/15 sm:grid-cols-2 lg:col-span-5">
            <Link href="/marketplace" className="arrow-nudge group bg-ink p-6 transition-colors hover:bg-white/[0.04]">
              <span className="survey text-accent">{t("mk_buyers")}</span>
              <span className="mt-3 flex items-center justify-between gap-4 text-[17px] font-medium">
                {t("mk_buyers_cta")} <span aria-hidden className="arrow">→</span>
              </span>
            </Link>
            <Link href="/register?type=supplier" className="arrow-nudge group bg-ink p-6 transition-colors hover:bg-white/[0.04]">
              <span className="survey text-accent">{t("mk_makers")}</span>
              <span className="mt-3 flex items-center justify-between gap-4 text-[17px] font-medium">
                {t("mk_makers_cta")} <span aria-hidden className="arrow">→</span>
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-10 lg:mt-12">
          <TradeDirectory
            rows={products.map((p) => {
              const maker = tenants.find((x) => x.id === p.tenantId);
              return {
                slug: p.slug,
                name: loc(p.name, locale),
                maker: maker?.name ?? "",
                makerSlug: maker?.slug,
                category: p.category,
                market: p.market,
                spec: p.specs[0] ? `${p.specs[0].label}: ${p.specs[0].value}` : undefined,
                moq: p.moq,
                image: p.image.src,
              };
            })}
            t={{
              categories: t("mk_categories"),
              all: t("mk_all"),
              market: t("mk_market"),
              any: t("mk_any"),
              export: t("mk_export"),
              local: t("mk_local"),
              both: t("mk_both"),
              moq: t("mk_moq"),
              inquire: t("mk_inquire"),
              results: t("mk_results"),
              none: t("mk_none"),
            }}
          />
        </div>
      </div>
    </section>
  );
}
