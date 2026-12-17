import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { FadeUp, Parallax, WordScrub } from "@/components/motion/primitives";
import { photoAvailable } from "@/lib/photos.server";
import { SectionMark } from "./section-mark";

/** 03 — Institutional overview: a scroll-read statement, layered photography and four pillars. */
export async function Overview() {
  const t = await getTranslations("home");
  const pillars = (["purpose", "development", "investment", "services"] as const).map((k) => ({
    k,
    title: t(`pillar_${k}_title`),
    body: t(`pillar_${k}_body`),
  }));
  const main = "/images/infra-security.jpg";
  const inset = "/images/shed-interior.jpg";

  return (
    <section id="overview" className="relative scroll-mt-24 bg-white py-24 lg:py-36">
      <div className="container-gg">
        <SectionMark index="01" label={t("overviewEyebrow")} />

        <WordScrub
          text={t("overviewStatement")}
          className="display-lg mt-10 max-w-[24ch] text-[clamp(30px,4.2vw,64px)] text-primary"
        />

        <div className="mt-20 grid gap-14 lg:mt-28 lg:grid-cols-12 lg:gap-6">
          {/* Layered photography */}
          <div className="relative lg:col-span-7 lg:pr-10">
            <Parallax className="aspect-[4/3]" distance={50}>
              <Photo src={main} alt="Factory entrance with the highlands beyond" available={photoAvailable(main)} ratio="fill" sizes="(min-width:1024px) 55vw, 100vw" hideCredit />
            </Parallax>
            <div className="relative -mt-24 ml-auto w-[52%] border-[10px] border-white sm:-mt-32 lg:-mr-16">
              <Parallax className="aspect-[4/5]" distance={30}>
                <Photo src={inset} alt="Machinist at work in a factory workshop" available={photoAvailable(inset)} ratio="fill" sizes="30vw" hideCredit />
              </Parallax>
            </div>
            <p className="mt-3 text-[11px] text-subtle">{t("overviewPhotoNote")}</p>
          </div>

          {/* Pillars */}
          <div className="lg:col-span-5 lg:pl-10">
            <dl className="border-t border-ink">
              {pillars.map((p, i) => (
                <FadeUp key={p.k} delay={i * 0.06}>
                  <div className="grid grid-cols-[48px_1fr] gap-4 border-b border-rule-strong py-7">
                    <dt className="survey pt-1 text-leaf">{String(i + 1).padStart(2, "0")}</dt>
                    <div>
                      <p className="font-serif text-[21px] font-semibold tracking-[-0.02em] text-ink">{p.title}</p>
                      <dd className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{p.body}</dd>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </dl>
            <ArrowLink href="/about" className="mt-9">{t("overviewCta")}</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
