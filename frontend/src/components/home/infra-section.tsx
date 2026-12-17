import { getTranslations } from "next-intl/server";
import { LineReveal } from "@/components/motion/primitives";
import { loc } from "@/lib/utils";
import { infrastructure } from "@/mocks/data/content";
import { sheds } from "@/mocks/data/sheds";
import { InfraExplorer, type InfraLayer } from "./infra-explorer";
import type { LayerId } from "./park-model";
import { SectionMark } from "./section-mark";

const order: LayerId[] = ["power", "water", "wastewater", "roads", "telecom", "security", "buildings"];

/** 07 — Infrastructure and facilities, explored on a 3D model of the estate. */
export async function InfraSection({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const layers: InfraLayer[] = order.map((id) => {
    const it = infrastructure.find((i) => i.slug === id);
    return {
      id,
      name: it ? loc(it.name, locale) : id,
      summary: it ? loc(it.summary, locale) : "",
      specs: (it?.specs ?? []).map((s) => [loc(s.label, locale), s.value] as [string, string]),
      href: `/infrastructure/${id}`,
    };
  });

  return (
    <section className="bg-white py-24 lg:py-36">
      <div className="container-gg">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionMark index="05" label={t("infraEyebrow")} />
            <LineReveal as="h2" lines={[t("infraHeadA"), t("infraHeadB")]} className="display-lg mt-8 text-[clamp(34px,4.4vw,68px)] text-primary" />
          </div>
          <p className="self-end text-[17px] leading-relaxed text-ink-soft lg:col-span-4 lg:col-start-9">{t("infraLead")}</p>
        </div>

        <div className="mt-14 lg:mt-20">
          <InfraExplorer
            layers={layers}
            sheds={sheds.map((s) => ({ code: s.code, status: s.status, areaSqm: s.areaSqm, heightM: s.heightM }))}
            t={{
              layers: t("infraLayers"),
              details: t("infraDetails"),
              loading: t("infraLoading"),
              drag: t("infraDrag"),
              note: t("infraNote"),
              facilityLabels: {
                substation: t("fac_substation"),
                reservoir: t("fac_reservoir"),
                treatment: t("fac_treatment"),
                tower: t("fac_tower"),
                gate: t("fac_gate"),
                admin: t("fac_admin"),
              },
              status: {
                available: t("st_available"),
                reserved: t("st_reserved"),
                occupied: t("st_occupied"),
                "under-construction": t("st_construction"),
              },
            }}
          />
        </div>
      </div>
    </section>
  );
}
