import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { SampleMark } from "@/components/shared/sample-mark";
import { Eyebrow, SectionHeader } from "@/components/shared/section-header";
import { Link } from "@/i18n/navigation";
import { photoAvailable } from "@/lib/photos.server";
import { loc } from "@/lib/utils";
import { infrastructure } from "@/mocks/data/content";
import { sectors } from "@/mocks/data/sectors";
import { SectorsExplorer } from "./sectors-explorer";

export async function Sectors({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("common");

  return (
    <section className="section border-t border-rule">
      <div className="container-gg">
        <SectionHeader index="03" eyebrow={t("sectorsEyebrow")} title={t("sectorsTitle")} action={<ArrowLink href="/sectors">{c("viewAll")}</ArrowLink>} />
        <div className="mt-14">
          <SectorsExplorer
            placeholderLabel={c("placeholderPhoto")}
            priorityLabel={locale === "am" ? "ቅድሚያ ዘርፍ" : "Priority sector"}
            rows={sectors.map((s) => ({
              slug: s.slug,
              name: loc(s.name, locale),
              summary: loc(s.summary, locale),
              image: s.image.src,
              brief: s.image.brief,
              available: photoAvailable(s.image.src),
              priority: s.priority,
            }))}
          />
        </div>
      </div>
    </section>
  );
}

const infraOrder = ["power", "water", "roads", "wastewater", "telecom", "buildings"];

/** Full-bleed photographic band followed by a two-column specification list. */
export async function Infrastructure({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("common");
  const band = "/images/aerial.jpg";
  const items = infraOrder.map((slug) => infrastructure.find((i) => i.slug === slug)!).filter(Boolean);

  return (
    <section>
      <div className="relative isolate">
        <Photo
          src={band}
          alt="Aerial view of park infrastructure"
          brief="Aerial photograph showing substation, roads, sheds and treatment plant"
          available={photoAvailable(band)}
          ratio="21/9"
          tone="dark"
          sizes="100vw"
          className="min-h-[360px]"
          placeholderLabel={c("placeholderPhoto")}
        />
        <div aria-hidden className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-0 flex items-end">
          <div className="container-gg pb-12 lg:pb-16">
            <Eyebrow index="04" light>{t("infraEyebrow")}</Eyebrow>
            <h2 className="mt-5 max-w-[22ch] text-[32px] text-white md:text-[48px]">{t("infraTitle")}</h2>
          </div>
        </div>
      </div>

      <div className="bg-paper">
        <div className="container-gg py-16 lg:py-20">
          <div className="flex justify-end">
            <SampleMark label={c("sampleData")} />
          </div>
          <ul className="mt-4 grid gap-x-16 md:grid-cols-2">
            {items.map((it) => (
              <li key={it.slug} className="border-t border-rule-strong">
                <Link href={`/infrastructure/${it.slug}`} className="arrow-nudge group grid grid-cols-[1fr_auto] gap-6 py-7">
                  <span>
                    <span className="font-serif text-[21px] font-semibold group-hover:text-primary">{loc(it.name, locale)}</span>
                    <span className="mt-2 block text-[15px] leading-relaxed text-muted">{loc(it.summary, locale)}</span>
                    <span className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[13px]">
                      {it.specs.slice(0, 2).map((sp) => (
                        <span key={sp.value} className="tabular">
                          <span className="text-subtle">{loc(sp.label, locale)}:</span> <span className="font-medium text-ink">{sp.value}</span>
                        </span>
                      ))}
                    </span>
                  </span>
                  <span aria-hidden className="arrow mt-1 text-[18px]">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <ArrowLink href="/infrastructure/layout" className="mt-10">
            {locale === "am" ? "የፓርኩን አቀማመጥ ይመልከቱ" : "Explore the park layout"}
          </ArrowLink>
        </div>
      </div>
    </section>
  );
}
