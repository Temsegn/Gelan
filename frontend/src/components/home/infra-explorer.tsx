"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { photoCredits } from "@/lib/photo-credits";
import { cn } from "@/lib/utils";
import { layerColor, ParkModel, type LayerId, type ModelShed } from "./park-model";

export interface InfraLayer {
  id: LayerId;
  name: string;
  summary: string;
  specs: [string, string][];
  href: string;
}

export interface InfraStrings {
  layers: string;
  details: string;
  loading: string;
  drag: string;
  note: string;
  facilityLabels: Record<string, string>;
  status: Record<ModelShed["status"], string>;
}

/** A photograph for each network. The park's own photos where we have them; otherwise a credited illustrative photo. */
const layerPhoto: Record<LayerId, string> = {
  power: "/images/infra-power.jpg",
  water: "/images/infra-water.jpg",
  wastewater: "/images/infra-wastewater.jpg",
  roads: "/images/aerial-gg.jpg",
  telecom: "/images/infra-telecom.jpg",
  security: "/images/infra-security-gg.jpg",
  buildings: "/images/shed-loading-gg.jpg",
};

/** Layer selector (radio group) + 3D model + technical readout. The text panel carries all information; the model illustrates it. */
export function InfraExplorer({ layers, sheds, t }: { layers: InfraLayer[]; sheds: ModelShed[]; t: InfraStrings }) {
  const [active, setActive] = useState<LayerId>("power");
  const cur = layers.find((l) => l.id === active)!;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + layers.length) % layers.length;
    setActive(layers[n].id);
    (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
  };

  return (
    <div className="grid grid-cols-1 border-y border-ink lg:grid-cols-12">
      {/* Layers */}
      <div className="min-w-0 border-b border-rule lg:col-span-3 lg:border-b-0 lg:border-r">
        <p className="survey px-1 pt-5 text-subtle lg:px-0">{t.layers}</p>
        <div role="radiogroup" aria-label={t.layers} className="no-scrollbar mt-3 flex gap-1 overflow-x-auto pb-4 lg:block lg:pb-6 lg:pr-6">
          {layers.map((l, i) => {
            const on = l.id === active;
            return (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(l.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "group flex shrink-0 items-center gap-3 border-l-2 px-3 py-2.5 text-left text-[15px] transition-colors lg:w-full lg:py-3",
                  on ? "border-l-[var(--c)] bg-paper font-semibold text-ink" : "border-l-transparent text-ink-soft hover:bg-paper/60 hover:text-ink",
                )}
                style={{ ["--c" as string]: layerColor[l.id] }}
              >
                <span aria-hidden className="size-2.5 shrink-0" style={{ backgroundColor: layerColor[l.id] }} />
                <span className="whitespace-nowrap lg:whitespace-normal">{l.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Model */}
      <div className="relative h-[52vh] min-h-[380px] min-w-0 bg-[#eef3ea] lg:col-span-6 lg:h-[680px]">
        <ParkModel
          sheds={sheds}
          layer={active}
          labels={t.facilityLabels}
          fallbackImage="/images/infra-sheds-gg.jpg"
          loadingLabel={t.loading}
          dragHint={t.drag}
        />
        {active === "buildings" && (
          <ul className="pointer-events-none absolute left-4 top-4 space-y-1 bg-white/90 px-3 py-2 text-[12px]">
            {(Object.keys(t.status) as ModelShed["status"][]).map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span aria-hidden className="size-2.5" style={{ backgroundColor: { available: "#2f8b4a", reserved: "#e8ae2e", occupied: "#9aa59e", "under-construction": "#c8d3cb" }[s] }} />
                {t.status[s]} <span className="text-subtle tabular">({sheds.filter((x) => x.status === s).length})</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Readout */}
      <div className="min-w-0 lg:col-span-3 lg:border-l lg:border-rule" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={cur.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full flex-col py-7 lg:px-7"
          >
            <span aria-hidden className="block h-1 w-10" style={{ backgroundColor: layerColor[cur.id] }} />
            <h3 className="mt-5 font-serif text-[clamp(20px,2vw,26px)] font-semibold leading-[1.1] tracking-[-0.03em]">{cur.name}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{cur.summary}</p>
            <LayerPhoto src={layerPhoto[cur.id]} name={cur.name} />
            {cur.specs.length > 0 && (
              <dl className="mt-5 border-t border-ink">
                {cur.specs.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-b border-rule py-3 text-[14px]">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-medium text-ink tabular">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Link href={cur.href} className="arrow-nudge mt-auto inline-flex items-center gap-2 pt-8 text-[15px] font-semibold text-primary">
              {t.details} <span aria-hidden className="arrow">→</span>
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="col-span-full border-t border-rule py-3 text-[12px] text-subtle">{t.note}</p>
    </div>
  );
}

function LayerPhoto({ src, name }: { src: string; name: string }) {
  const c = photoCredits[src];
  const own = c && !c.source;
  return (
    <figure className="mt-5">
      <div className="relative aspect-[16/10] overflow-hidden bg-paper">
        <Image src={src} alt={c?.caption ?? name} fill sizes="(min-width:1024px) 25vw, 100vw" className="object-cover" />
      </div>
      <figcaption className="mt-1.5 text-[11.5px] leading-snug text-subtle">
        {own ? c.caption : c ? `Illustrative photo: ${c.caption} · ${c.author} · ${c.license}` : name}
      </figcaption>
    </figure>
  );
}
