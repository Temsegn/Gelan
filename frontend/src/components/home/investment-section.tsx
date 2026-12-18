import { getTranslations } from "next-intl/server";
import { LineReveal } from "@/components/motion/primitives";
import { formatNumber } from "@/lib/utils";
import { sectors } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";
import { InvestStory, type InvestStep } from "./invest-story";
import { SectionMark } from "./section-mark";

/** 05 — Investment opportunities as a five-part story. Figures come from the shed register. */
export async function InvestmentSection() {
  const t = await getTranslations("home");
  const available = sheds.filter((s) => s.status === "available");
  const areas = available.map((s) => s.areaSqm);
  const maxPower = Math.max(...available.map((s) => s.powerKva));

  const steps: InvestStep[] = [
    {
      id: "sheds",
      kicker: t("inv_sheds_kicker"),
      title: t("inv_sheds_title"),
      body: t("inv_sheds_body"),
      facts: [
        [t("inv_fact_available"), String(available.length)],
        [t("inv_fact_size"), `${formatNumber(Math.min(...areas))}–${formatNumber(Math.max(...areas))} m²`],
        [t("inv_fact_power"), `${formatNumber(maxPower)} kVA`],
      ],
      cta: { label: t("viewAllSheds"), href: "/investment/sheds" },
      image: { src: "/images/infra-sheds-gg.jpg", alt: "Factory sheds along an estate road" },
    },
    {
      id: "land",
      kicker: t("inv_land_kicker"),
      title: t("inv_land_title"),
      body: t("inv_land_body"),
      cta: { label: t("inv_land_cta"), href: "/investment/land" },
      image: { src: "/images/hero-gg.jpg", alt: "Aerial view of Gelan Gura Industrial Park and the land around it" },
    },
    {
      id: "sectors",
      kicker: t("inv_sectors_kicker"),
      title: t("inv_sectors_title"),
      body: t("inv_sectors_body"),
      facts: [
        [t("inv_fact_sectors"), String(sectors.length)],
        [t("inv_fact_priority"), String(sectors.filter((s) => s.priority).length)],
        [t("inv_fact_phase"), "I"],
      ],
      cta: { label: t("inv_sectors_cta"), href: "/investment/priority-sectors" },
      image: { src: "/images/shed-interior-gg.jpg", alt: "Worker at a planing machine in a Gelan Gura factory" },
    },
    {
      id: "procedures",
      kicker: t("inv_proc_kicker"),
      title: t("inv_proc_title"),
      body: t("inv_proc_body"),
      steps: [t("inv_proc_1"), t("inv_proc_2"), t("inv_proc_3"), t("inv_proc_4")],
      cta: { label: t("inv_proc_cta"), href: "/investment/procedures" },
      image: { src: "/images/infra-common.jpg", alt: "Administration building" },
    },
    {
      id: "facilitation",
      kicker: t("inv_fac_kicker"),
      title: t("inv_fac_title"),
      body: t("inv_fac_body"),
      cta: { label: t("submitInquiry"), href: "/investment/inquiry" },
      image: { src: "/images/shed-loading-gg.jpg", alt: "Multi-storey factory blocks with loading doors at street level" },
    },
  ];

  return (
    <section className="bg-paper py-16 lg:py-24">
      <div className="container-gg">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionMark index="03" label={t("investEyebrow")} />
            <LineReveal as="h2" lines={[t("investHeadA"), t("investHeadB")]} className="display-lg mt-8 text-[clamp(28px,3vw,44px)] text-primary" />
          </div>
          <p className="self-end text-[17px] leading-relaxed text-ink-soft lg:col-span-4 lg:col-start-9">{t("investLead")}</p>
        </div>
        <div className="mt-10 lg:mt-14">
          <InvestStory steps={steps} ofLabel={t("of")} />
        </div>
      </div>
    </section>
  );
}
