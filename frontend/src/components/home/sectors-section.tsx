import { getTranslations } from "next-intl/server";
import { loc } from "@/lib/utils";
import { sectors } from "@/mocks/data/sectors";
import { SectorsRail, type SectorPanel } from "./sectors-rail";

/** Each sector carries its own colour and signature word, drawn from the brand's extended palette. */
const identity: Record<string, { tone: string; signature: string; image?: string }> = {
  "agro-processing": { tone: "#9a6a0c", signature: "Harvest → product", image: "/images/product-milk.jpg" },
  "light-manufacturing": { tone: "#1f6b3a", signature: "Craft at scale", image: "/images/sector-light-gg.jpg" },
  "assembly-engineering": { tone: "#244c70", signature: "Precision", image: "/images/sector-assembly-gg.jpg" },
  "construction-materials": { tone: "#7a4a2e", signature: "Structure", image: "/images/sector-construction.jpg" },
  sme: { tone: "#4f6420", signature: "Enterprise", image: "/images/infra-water.jpg" },
  other: { tone: "#33443a", signature: "Opportunity", image: "/images/sector-other-gg.jpg" },
};

/** 06 — Industrial sectors. */
export async function SectorsSection({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const panels: SectorPanel[] = sectors.map((s) => {
    const id = identity[s.slug] ?? { tone: "#0f4a2a", signature: "" };
    return {
      slug: s.slug,
      name: loc(s.name, locale),
      summary: loc(s.summary, locale),
      image: id.image ?? s.image.src,
      alt: loc(s.image.alt, locale) || loc(s.name, locale),
      tone: id.tone,
      signature: id.signature,
      priority: s.priority,
    };
  });

  return (
    <SectorsRail
      panels={panels}
      t={{
        mark: t("sectorsEyebrow"),
        title: t("sectorsTitle"),
        lead: t("sectorsLead"),
        hint: t("sectorsHint"),
        explore: t("sectorsExplore"),
        priority: t("sectorsPriority"),
        all: t("sectorsAll"),
      }}
    />
  );
}
