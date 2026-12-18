"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { EASE, LineReveal } from "@/components/motion/primitives";
import { cn } from "@/lib/utils";

export interface HeroSlide {
  src: string;
  alt: string;
  credit?: string;
}

export interface HeroStrings {
  eyebrow: string;
  lines: string[];
  intro: string;
  primary: string;
  secondary: string;
  location: string;
  locationValue: string;
  corridor: string;
  corridorValue: string;
  localTime: string;
  scroll: string;
  pause: string;
  play: string;
  coordinates: string;
}

const SLIDE_MS = 7000;

/**
 * Near-full-screen photographic hero. Slow cross-dissolves between park photographs, a masked
 * headline entrance and scroll-linked depth. Pausable; static for reduced-motion visitors.
 */
export function HeroCinema({ slides, t }: { slides: HeroSlide[]; t: HeroStrings }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [time, setTime] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const running = !paused && !reduce;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [index, running, slides.length]);

  // Local time at the park (East Africa Time) — a quiet sign that this is a real place.
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Addis_Ababa" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const current = slides[index];

  return (
    <section ref={ref} aria-label={t.eyebrow} className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-ink text-white">
      {/* Photography */}
      <motion.div aria-hidden={false} className="absolute inset-0 -z-10" style={reduce ? undefined : { y: bgY }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={current.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { scale: 1.12 }}
              animate={{ scale: 1.02 }}
              transition={{ duration: SLIDE_MS / 1000 + 2, ease: "linear" }}
            >
              <Image src={current.src} alt={current.alt} fill priority={index === 0} sizes="100vw" className="object-cover" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        {/* Flat scrims for legibility: one overall, one solid band under the information bar. */}
        <div className="absolute inset-0 bg-[#06150d]/55" />
      </motion.div>

      <motion.div className="container-gg flex h-full flex-col" style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}>
        <div className="flex flex-1 flex-col justify-end pb-10 pt-40 md:pb-14">
          <motion.p
            className="survey flex items-center gap-3 text-white/70"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.2 }}
          >
            <span aria-hidden className="inline-block h-px w-10 bg-accent" />
            {t.eyebrow}
          </motion.p>

          <LineReveal
            as="h1"
            onView={false}
            delay={0.25}
            lines={t.lines}
            className="display-xl mt-6 max-w-[18ch] text-[clamp(34px,4.6vw,64px)] !leading-[1.06] text-white md:max-w-none"
          />

          <div className="mt-8 grid gap-6 md:grid-cols-12 md:items-end">
            <motion.p
              className="max-w-[52ch] text-[16px] leading-relaxed text-white/80 md:col-span-6 md:text-[17px]"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE, delay: 0.8 }}
            >
              {t.intro}
            </motion.p>
            <motion.div
              className="btn-row items-center md:col-span-6 md:justify-end"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE, delay: 0.95 }}
            >
              <Link
                href="/investment"
                className="arrow-nudge group inline-flex h-11 items-center justify-center gap-2 bg-accent px-5 text-[14px] md:h-12 md:px-6 md:text-[14.5px] font-semibold text-ink transition-colors hover:bg-white"
              >
                {t.primary}
                <span aria-hidden className="arrow">→</span>
              </Link>
              <a
                href="#overview"
                className="inline-flex h-11 items-center justify-center gap-2 border border-white/45 px-5 text-[14px] md:h-12 md:px-6 md:text-[14.5px] font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-ink"
              >
                {t.secondary}
              </a>
            </motion.div>
          </div>
        </div>

        {/* Information bar */}
        <div className="grid grid-cols-2 gap-y-4 border-t border-white/20 py-5 text-[13px] md:grid-cols-12 md:py-6">
          <dl className="contents">
            <div className="md:col-span-3">
              <dt className="survey text-white/50">{t.location}</dt>
              <dd className="mt-1 text-white">{t.locationValue}</dd>
            </div>
            <div className="md:col-span-3">
              <dt className="survey text-white/50">{t.corridor}</dt>
              <dd className="mt-1 text-white">{t.corridorValue}</dd>
            </div>
            <div className="hidden md:col-span-2 md:block">
              <dt className="survey text-white/50">{t.localTime}</dt>
              <dd className="mt-1 text-white tabular" suppressHydrationWarning>
                {time ?? "—"} <span className="text-white/50">EAT</span>
              </dd>
            </div>
          </dl>

          {/* Slide controls */}
          <div className="col-span-2 flex items-center gap-4 md:col-span-4 md:justify-end">
            <span className="survey text-white/60 tabular">
              {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>
            <div className="flex flex-1 gap-1.5 md:max-w-[200px]" role="tablist" aria-label="Photographs">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={s.alt}
                  onClick={() => setIndex(i)}
                  className="relative h-6 flex-1"
                >
                  <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white/25" />
                  <span
                    key={`${i}-${index}-${running}`}
                    className={cn(
                      "absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-white",
                      i < index && "w-full",
                      i > index && "w-0",
                      i === index && (running ? "hero-progress w-full" : "w-full"),
                    )}
                    style={i === index && running ? { animationDuration: `${SLIDE_MS}ms` } : undefined}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t.play : t.pause}
              className="grid size-8 place-items-center border border-white/30 text-white/80 hover:border-white hover:text-white"
            >
              {paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
            </button>
          </div>
        </div>
        {current.credit && <p className="pb-3 text-right text-[10.5px] text-white/45">{current.credit}</p>}
      </motion.div>

      {/* Scroll cue */}
      <div aria-hidden className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 lg:flex xl:right-10">
        <span className="survey text-white/55 [writing-mode:vertical-rl]">{t.scroll}</span>
        <span className="relative block h-20 w-px overflow-hidden bg-white/20">
          <span className="scroll-cue absolute inset-x-0 top-0 h-8 bg-white" />
        </span>
        <span className="survey text-white/40 [writing-mode:vertical-rl]">{t.coordinates}</span>
      </div>
    </section>
  );
}
