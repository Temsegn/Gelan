import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Reveal } from "@/components/shared/reveal";
import { Eyebrow } from "@/components/shared/section-header";
import { loc } from "@/lib/utils";
import { advantages } from "@/mocks/data/park";

/** 5/7 split: sticky heading left, editorial numbered list right. */
export async function WhyInvest({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("common");

  return (
    <section className="section bg-paper">
      <div className="container-gg grid gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32 lg:pr-12">
            <Eyebrow index="01">{t("whyEyebrow")}</Eyebrow>
            <h2 className="mt-5 text-[34px] md:text-[44px]">{t("whyTitle")}</h2>
            <p className="lead mt-6">{t("whyLead")}</p>
            <ArrowLink href="/investment" className="mt-8">{c("learnMore")}</ArrowLink>
          </div>
        </div>

        <ol className="border-t border-ink lg:col-span-7">
          {advantages.map((a, i) => (
            <Reveal as="li" key={a.id} className="grid grid-cols-[56px_1fr] gap-4 border-b border-rule-strong py-8 md:grid-cols-[88px_1fr] md:py-10">
              <span className="font-serif text-[22px] font-semibold text-leaf tabular md:text-[28px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-[22px] md:text-[26px]">{loc(a.title, locale)}</h3>
                <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-ink-soft">{loc(a.body, locale)}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
