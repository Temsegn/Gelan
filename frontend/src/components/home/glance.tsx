import { getTranslations } from "next-intl/server";
import { FadeUp, LineReveal } from "@/components/motion/primitives";
import { formatNumber, loc } from "@/lib/utils";
import { tenants } from "@/mocks/data/content";
import { parkFacts } from "@/mocks/data/park";
import { sheds } from "@/mocks/data/sheds";
import { SectionMark } from "./section-mark";

/** Deterministic topographic contours: the park as surveyed ground. */
function contours(): string[] {
  const paths: string[] = [];
  const centres = [
    { cx: 1180, cy: 160, n: 11, seed: 1.3 },
    { cx: 180, cy: 620, n: 8, seed: 2.7 },
  ];
  for (const c of centres) {
    for (let k = 1; k <= c.n; k++) {
      const r = 40 + k * 46;
      let d = "";
      for (let a = 0; a <= 64; a++) {
        const th = (a / 64) * Math.PI * 2;
        const wob = 1 + 0.09 * Math.sin(3 * th + c.seed + k * 0.4) + 0.05 * Math.sin(5 * th + k * 0.9);
        const x = c.cx + Math.cos(th) * r * wob * 1.25;
        const y = c.cy + Math.sin(th) * r * wob * 0.8;
        d += `${a === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
      }
      paths.push(d + "Z");
    }
  }
  return paths;
}

/** 04 — Park at a glance. Large figures on deep forest green, separated by hairlines. */
export async function Glance({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const fact = (id: string) => parkFacts.find((f) => f.id === id)!;
  const available = sheds.filter((s) => s.status === "available").length;
  const makers = tenants.filter((x) => x.approved).length;
  // Derived from the shed register rather than quoted, so the figure always matches the data.
  const floor = sheds.reduce((sum, s) => sum + s.areaSqm, 0);

  const figures = [
    { value: formatNumber(floor), unit: "m²", label: t("glanceFloor"), note: t("glanceFloorNote") },
    { value: fact("sheds").value, unit: "", label: loc(fact("sheds").label, locale), note: loc(fact("sheds").note, locale) },
    { value: String(available), unit: "", label: t("glanceAvailable"), note: t("glanceAvailableNote") },
    { value: String(makers), unit: "", label: t("glanceMakers"), note: t("glanceMakersNote") },
  ];

  return (
    <section aria-label={t("glanceEyebrow")} className="relative isolate overflow-hidden bg-primary-deep py-24 text-white lg:py-32">
      <svg aria-hidden className="absolute inset-0 -z-10 h-full w-full opacity-[0.09]" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice">
        {contours().map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#9bd26c" strokeWidth="1" />
        ))}
      </svg>

      <div className="container-gg">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionMark index="02" label={t("glanceEyebrow")} light />
            <LineReveal as="h2" lines={[t("glanceTitle")]} className="display-lg mt-8 text-[clamp(26px,2.8vw,40px)] !text-white" />
          </div>
          <p className="self-end text-[17px] leading-relaxed text-white/70 lg:col-span-5 lg:col-start-8">{t("glanceLead")}</p>
        </div>

        <dl className="mt-16 grid grid-cols-2 border-t border-white/20 lg:mt-24 lg:grid-cols-4">
          {figures.map((f, i) => (
            <FadeUp key={f.label} delay={i * 0.08} className={i % 2 === 1 ? "border-l border-white/15" : i === 2 ? "lg:border-l lg:border-white/15" : ""}>
              <div className={i % 2 === 1 || i === 2 ? "flex h-full flex-col py-8 pl-5 md:pl-8" : "flex h-full flex-col py-8 pr-5 md:pr-8"}>
                <span className="survey text-white/45">{String.fromCharCode(65 + i)}</span>
                <dd className="order-2 mt-6 font-serif text-[clamp(36px,3.8vw,56px)] font-semibold leading-[0.9] tracking-[-0.05em] text-white tabular">
                  {f.value}
                  {f.unit && <span className="ml-2 text-[0.32em] font-medium tracking-normal text-accent">{f.unit}</span>}
                </dd>
                <dt className="order-3 mt-6 text-[15px] font-medium text-white">{f.label}</dt>
                {f.note && <p className="order-4 mt-1 text-[13px] text-white/55">{f.note}</p>}
              </div>
            </FadeUp>
          ))}
        </dl>
      </div>
    </section>
  );
}
