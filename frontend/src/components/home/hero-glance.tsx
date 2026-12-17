import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Photo } from "@/components/shared/photo";
import { LeafMark } from "@/components/shared/leaf-mark";
import { SampleMark } from "@/components/shared/sample-mark";
import { Eyebrow } from "@/components/shared/section-header";
import { photoAvailable } from "@/lib/photos.server";
import { loc, SHOW_UNVERIFIED } from "@/lib/utils";
import { parkFacts } from "@/mocks/data/park";

export async function Hero() {
  const t = await getTranslations("home");
  const m = await getTranslations("meta");
  const c = await getTranslations("common");
  const src = "/images/hero.jpg";

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <div className="absolute inset-0 -z-10">
        <Photo
          src={src}
          alt="Ethiopian highlands"
          brief="Wide aerial or eye-level photograph of the park: sheds, roads, mountains on the horizon"
          available={photoAvailable(src)}
          ratio="fill"
          tone="dark"
          priority
          sizes="100vw"
          placeholderLabel={c("placeholderPhoto")}
        />
        {/* Flat scrim for legibility — not a gradient */}
        <div aria-hidden className="absolute inset-0 bg-primary-deep/60" />
      </div>
      <LeafMark className="absolute -right-12 -top-14 hidden w-[320px] opacity-95 md:block lg:w-[400px]" />

      <div className="container-gg flex min-h-[560px] flex-col justify-end pb-20 pt-32 md:min-h-[min(78vh,720px)] lg:pb-24">
        <div className="max-w-[880px]">
          <Eyebrow light>{m("siteName")}</Eyebrow>
          <h1 className="mt-6 text-[40px] leading-[1.08] text-white md:text-[56px] lg:text-[68px]">{m("tagline")}</h1>
          <p className="mt-7 max-w-[60ch] text-[18px] leading-relaxed text-white/80 md:text-[19px]">{t("heroIntro")}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Button asChild variant="accent" size="lg">
              <Link href="/investment">
                {t("heroPrimary")} <span aria-hidden className="arrow">→</span>
              </Link>
            </Button>
            <ArrowLink href="/contact" light>{t("heroSecondary")}</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export async function ParkAtAGlance({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const c = await getTranslations("common");

  return (
    <section aria-labelledby="glance-title" className="border-b border-rule bg-white">
      <div className="container-gg py-14 lg:py-16">
        <h2 id="glance-title" className="eyebrow !font-sans !text-[12px] !font-semibold">
          {t("glanceEyebrow")}
        </h2>
        <dl className="mt-8 grid grid-cols-2 lg:grid-cols-4">
          {parkFacts.map((f, i) => {
            const show = f.verified || (SHOW_UNVERIFIED && f.value !== "—");
            return (
              <div
                key={f.id}
                className={[
                  "flex flex-col py-4 pr-6",
                  i % 2 === 1 ? "border-l border-rule pl-6" : "",
                  i >= 2 ? "border-t border-rule lg:border-t-0" : "",
                  i === 2 ? "lg:border-l lg:pl-6" : "",
                ].join(" ")}
              >
                <dd className="order-1 font-serif text-[30px] font-semibold leading-none text-ink tabular md:text-[38px]">
                  {show ? (
                    <>
                      {f.value}
                      {f.unit && <span className="ml-1.5 text-[18px] text-muted">{f.unit}</span>}
                    </>
                  ) : (
                    <span className="text-[22px] text-subtle md:text-[24px]">{c("toBeConfirmed")}</span>
                  )}
                </dd>
                <dt className="order-2 mt-4 text-[14px] font-medium text-ink">{loc(f.label, locale)}</dt>
                {f.note && <dd className="order-3 mt-0.5 text-[13px] text-muted">{loc(f.note, locale)}</dd>}
                {!f.verified && show && <dd className="order-4 mt-2"><SampleMark label={c("sampleData")} /></dd>}
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
