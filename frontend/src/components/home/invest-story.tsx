"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface InvestStep {
  id: string;
  kicker: string;
  title: string;
  body: string;
  facts?: [string, string][];
  steps?: string[];
  cta: { label: string; href: string };
  image: { src: string; alt: string };
}

/**
 * Sticky scrollytelling: the photograph and step counter on the left stay in place while the
 * reader moves through five investment routes on the right. On small screens each step carries
 * its own image inline.
 */
export function InvestStory({ steps, ofLabel }: { steps: InvestStep[]; ofLabel: string }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const cur = steps[active];

  return (
    <div className="grid lg:grid-cols-12 lg:gap-6">
      {/* Sticky media column */}
      <div className="hidden lg:col-span-6 lg:block">
        <div className="sticky top-[12vh] h-[76vh]">
          <div className="relative h-full overflow-hidden bg-primary-deep">
            <AnimatePresence initial={false}>
              <motion.div
                key={cur.image.src}
                className="absolute inset-0"
                initial={reduce ? false : { opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <Image src={cur.image.src} alt={cur.image.alt} fill sizes="50vw" className="object-cover" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-ink/70 px-7 py-5 text-white">
              <span className="font-serif text-[clamp(40px,4.4vw,64px)] font-semibold leading-none tracking-[-0.05em] tabular">
                {String(active + 1).padStart(2, "0")}
                <span className="ml-2 text-[16px] font-medium tracking-normal text-white/50">
                  {ofLabel} {String(steps.length).padStart(2, "0")}
                </span>
              </span>
              <span className="survey max-w-[24ch] text-right text-white/70">{cur.kicker}</span>
            </div>
          </div>
          {/* Progress rail */}
          <div className="mt-4 flex gap-1.5">
            {steps.map((s, i) => (
              <span key={s.id} className={cn("h-[3px] flex-1 transition-colors duration-500", i <= active ? "bg-primary" : "bg-rule")} />
            ))}
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="lg:col-span-6 lg:pl-12">
        {steps.map((s, i) => (
          <div
            key={s.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-i={i}
            className={cn("flex flex-col justify-center border-t border-rule-strong py-12 lg:min-h-[76vh] lg:border-t-0 lg:py-0", i === 0 && "border-t-0 pt-0")}
          >
            <div className="relative mb-8 aspect-[16/10] overflow-hidden lg:hidden">
              <Image src={s.image.src} alt={s.image.alt} fill sizes="100vw" className="object-cover" />
            </div>
            <p className={cn("survey transition-colors duration-500", i === active ? "text-leaf" : "text-subtle")}>
              {String(i + 1).padStart(2, "0")} — {s.kicker}
            </p>
            <h3
              className={cn(
                "mt-5 font-serif text-[clamp(24px,2.4vw,34px)] font-semibold leading-[1.05] tracking-[-0.035em] transition-colors duration-500",
                i === active ? "text-primary" : "text-primary lg:text-primary/35",
              )}
            >
              {s.title}
            </h3>
            <p className="mt-5 max-w-[50ch] text-[17px] leading-relaxed text-ink-soft">{s.body}</p>

            {s.facts && (
              <dl className="mt-8 grid max-w-[520px] grid-cols-3 border-t border-ink">
                {s.facts.map(([k, v], j) => (
                  <div key={k} className={cn("py-4", j > 0 && "border-l border-rule pl-4")}>
                    <dt className="survey text-subtle">{k}</dt>
                    <dd className="mt-1.5 font-serif text-[clamp(18px,1.6vw,22px)] font-semibold tracking-[-0.03em] text-ink tabular">{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            {s.steps && (
              <ol className="mt-8 grid max-w-[560px] grid-cols-2 gap-x-6 border-t border-ink sm:grid-cols-4">
                {s.steps.map((st, j) => (
                  <li key={st} className="border-b border-rule py-4 sm:border-b-0">
                    <span className="survey text-leaf">{String(j + 1).padStart(2, "0")}</span>
                    <span className="mt-1.5 block text-[14px] font-medium leading-snug text-ink">{st}</span>
                  </li>
                ))}
              </ol>
            )}

            <Link href={s.cta.href} className="arrow-nudge mt-9 inline-flex items-center gap-3 self-start border-b border-ink pb-1 text-[15px] font-semibold text-ink hover:border-primary hover:text-primary">
              {s.cta.label} <span aria-hidden className="arrow">→</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
