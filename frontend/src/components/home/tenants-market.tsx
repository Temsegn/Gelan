import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { SectionHeader } from "@/components/shared/section-header";
import { Link } from "@/i18n/navigation";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";
import { products, tenants } from "@/mocks/data/content";
import { getSector } from "@/mocks/data/sectors";

/** Ruled logo wall. Until approved logos exist, companies appear as monochrome wordmarks. */
export async function Tenants({ locale }: { locale: string }) {
  const t = await getTranslations("home");

  return (
    <section className="section">
      <div className="container-gg">
        <SectionHeader index="05" eyebrow={t("tenantsEyebrow")} title={t("tenantsTitle")} action={<ArrowLink href="/tenants">{t("tenantDirectory")}</ArrowLink>} />
        <ul className="mt-14 grid grid-cols-2 border-l border-t border-rule md:grid-cols-4">
          {tenants.filter((x) => x.approved).map((x) => (
            <li key={x.id} className="border-b border-r border-rule">
              <Link href={`/tenants/${x.slug}`} className="group flex aspect-[16/10] flex-col justify-between p-5 transition-colors hover:bg-paper md:p-7">
                <span className="font-serif text-[19px] font-semibold leading-tight text-ink/45 grayscale transition-colors duration-200 group-hover:text-primary md:text-[22px]">
                  {x.name}
                </span>
                <span className="text-[12px] uppercase tracking-[0.12em] text-subtle">{loc(getSector(x.sector)?.name, locale).split(" and ")[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const marketLabel = { local: "Local market", export: "Export", both: "Local & export" } as const;

/** Horizontal scroll rail of products on flat white. */
export async function Marketplace({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("common");

  return (
    <section className="section border-t border-rule bg-white">
      <div className="container-gg">
        <SectionHeader index="06" eyebrow={t("marketEyebrow")} title={t("marketTitle")} lead={t("marketLead")} action={<ArrowLink href="/marketplace">{t("browseProducts")}</ArrowLink>} />
      </div>
      <div className="mt-14 overflow-x-auto no-scrollbar" tabIndex={0} aria-label={t("marketTitle")}>
        <ul className="container-gg flex snap-x snap-mandatory gap-6 pb-2">
          {products.map((p) => {
            const maker = tenants.find((x) => x.id === p.tenantId);
            return (
              <li key={p.id} className="w-[260px] shrink-0 snap-start md:w-[300px]">
                <Link href={`/marketplace/${p.slug}`} className="group block">
                  <Photo src={p.image.src} alt={loc(p.image.alt, locale)} brief={p.image.brief} available={photoAvailable(p.image.src)} ratio="4/5" sizes="300px" placeholderLabel={c("placeholderPhoto")} />
                  <p className="mt-4 text-[12px] uppercase tracking-[0.12em] text-subtle">{p.category}</p>
                  <p className="mt-1.5 font-serif text-[19px] font-semibold leading-snug group-hover:text-primary">{loc(p.name, locale)}</p>
                  <p className="mt-1 text-[14px] text-muted">
                    {maker?.name} · {marketLabel[p.market]}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
