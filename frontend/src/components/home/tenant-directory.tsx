"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";

export interface DirectoryRow {
  slug: string;
  name: string;
  activity: string;
  sector: string;
  shed?: string;
  since: number;
  workforce?: string;
  image: string;
}

/**
 * Ruled company register. On devices with a fine pointer a photograph of the company's sector
 * follows the cursor, so the list stays typographic while still showing what each firm does.
 */
export function TenantDirectory({ rows, cols }: { rows: DirectoryRow[]; cols: { company: string; activity: string; sector: string; shed: string; since: string } }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        x.set(e.clientX);
        y.set(e.clientY);
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div className="hidden grid-cols-12 gap-6 border-b border-ink pb-3 md:grid">
        <span className="survey col-span-1 text-subtle">No.</span>
        <span className="survey col-span-4 text-subtle">{cols.company}</span>
        <span className="survey col-span-4 text-subtle">{cols.activity}</span>
        <span className="survey col-span-2 text-subtle">{cols.sector}</span>
        <span className="survey col-span-1 text-right text-subtle">{cols.since}</span>
      </div>
      <ul>
        {rows.map((r, i) => (
          <li key={r.slug} className="border-b border-rule-strong">
            <Link
              href={`/tenants/${r.slug}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onFocus={() => setHover(null)}
              className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-1 py-6 transition-colors hover:bg-paper md:py-7"
            >
              <span className="survey col-span-2 text-subtle md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <span className="col-span-10 font-serif text-[clamp(18px,1.6vw,22px)] font-semibold leading-tight tracking-[-0.03em] text-ink transition-colors group-hover:text-primary md:col-span-4 md:text-[28px]">
                {r.name}
              </span>
              <span className="col-span-10 col-start-3 text-[15px] leading-relaxed text-ink-soft md:col-span-4 md:col-start-auto">{r.activity}</span>
              <span className="col-span-10 col-start-3 text-[13px] text-muted md:col-span-2 md:col-start-auto">
                {r.sector}
                {r.shed && <span className="block text-subtle">{cols.shed} {r.shed}</span>}
              </span>
              <span className="hidden text-right text-[14px] text-muted tabular md:col-span-1 md:block">{r.since}</span>
            </Link>
          </li>
        ))}
      </ul>

      {!reduce && (
        <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-30 hidden md:block" style={{ x: sx, y: sy }}>
          <AnimatePresence>
            {hover !== null && (
              <motion.div
                key={rows[hover].slug}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-6 top-6 h-[200px] w-[280px] overflow-hidden bg-ink shadow-float"
              >
                <Image src={rows[hover].image} alt="" fill sizes="280px" className="object-cover" />
                <span className="absolute bottom-0 left-0 bg-ink/80 px-2.5 py-1 text-[11px] text-white">{rows[hover].sector}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
