"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface SectorPanel {
  slug: string;
  name: string;
  summary: string;
  image: string;
  alt: string;
  tone: string;
  signature: string;
  priority: boolean;
}

export interface SectorsRailStrings {
  mark: string;
  title: string;
  lead: string;
  hint: string;
  explore: string;
  priority: string;
  all: string;
}

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Desktop: the section pins and vertical scrolling moves a horizontal sequence of sector panels.
 * Touch, narrow screens and reduced motion: a native horizontal rail with snap points.
 */
export function SectorsRail({ panels, t }: { panels: SectorPanel[]; t: SectorsRailStrings }) {
  const reduce = useReducedMotion();
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [dist, setDist] = useState(0);

  useIso(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (not (pointer: coarse))");
    const measure = () => {
      const on = mq.matches && !reduce;
      setPinned(on);
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, [reduce]);

  // Re-measure once the pinned track has rendered (and after images settle).
  useIso(() => {
    const m = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    m();
    const id = setTimeout(m, 400);
    return () => clearTimeout(id);
  }, [pinned]);

  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (v) => -v * dist);
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const intro = (
    <div className="flex w-[min(86vw,420px)] shrink-0 flex-col justify-between pr-10 lg:w-[min(34vw,460px)]">
      <div>
        <p className="survey flex items-center gap-4 text-white/60">
          <span className="text-accent">04</span>
          <span aria-hidden className="h-px w-12 bg-white/30" />
          {t.mark}
        </p>
        <h2 className="display-lg mt-8 text-[clamp(34px,3.8vw,60px)] !text-white">{t.title}</h2>
        <p className="mt-6 max-w-[38ch] text-[16px] leading-relaxed text-white/70">{t.lead}</p>
      </div>
      <div className="mt-10 flex items-center justify-between gap-6">
        <span className="survey text-white/50">{t.hint}</span>
        <Link href="/sectors" className="arrow-nudge inline-flex items-center gap-2 border-b border-white/40 pb-1 text-[14px] font-medium text-white hover:border-white">
          {t.all} <span aria-hidden className="arrow">→</span>
        </Link>
      </div>
    </div>
  );

  const cards = panels.map((p, i) => (
    <Link
      key={p.slug}
      href={`/sectors/${p.slug}`}
      className={cn(
        "group relative block shrink-0 snap-start overflow-hidden bg-ink",
        "h-[68vh] min-h-[460px] w-[86vw] md:w-[70vw] lg:h-[74vh] lg:w-[min(64vw,980px)]",
      )}
    >
      <Image src={p.image} alt={p.alt} fill sizes="(min-width:1024px) 64vw, 86vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-gg)] group-hover:scale-[1.04]" />
      <div className="absolute inset-0 bg-ink/25" />
      {/* Identity block */}
      <div className="absolute bottom-0 left-0 flex w-full flex-col p-7 md:w-[54%] md:p-9" style={{ backgroundColor: p.tone }}>
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-serif text-[clamp(44px,4.6vw,76px)] font-semibold leading-none tracking-[-0.05em] text-white/95 tabular">{String(i + 1).padStart(2, "0")}</span>
          <span className="survey text-white/75">{p.signature}</span>
        </div>
        <h3 className="mt-6 font-serif text-[clamp(24px,2.2vw,34px)] font-semibold leading-[1.08] tracking-[-0.03em] !text-white">{p.name}</h3>
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-white/85">{p.summary}</p>
        <span className="mt-6 flex items-center justify-between border-t border-white/30 pt-4 text-[14px] font-medium text-white">
          <span className="arrow-nudge inline-flex items-center gap-2">
            {t.explore} <span aria-hidden className="arrow">→</span>
          </span>
          {p.priority && <span className="survey text-white/80">{t.priority}</span>}
        </span>
      </div>
    </Link>
  ));

  return (
    <section className="bg-ink text-white">
      {pinned ? (
        <div ref={outer} style={{ height: `calc(100vh + ${dist}px)` }} className="relative">
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
            <motion.div ref={track} style={{ x }} className="flex items-stretch gap-6 pl-[max(40px,calc((100vw-1320px)/2+40px))] pr-[8vw]">
              {intro}
              {cards}
            </motion.div>
            <div className="container-gg mt-8">
              <div className="h-px w-full bg-white/15">
                <motion.div style={{ scaleX: bar }} className="h-px origin-left bg-accent" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-20 md:py-28">
          <div className="container-gg">{intro}</div>
          <div ref={track} className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 md:gap-6 md:px-10" tabIndex={0} aria-label={t.title}>
            {cards}
          </div>
        </div>
      )}
    </section>
  );
}
