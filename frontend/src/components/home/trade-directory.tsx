"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface TradeRow {
  slug: string;
  name: string;
  maker: string;
  makerSlug?: string;
  category: string;
  market: "local" | "export" | "both";
  spec?: string;
  moq?: string;
  image: string;
}

export interface TradeStrings {
  categories: string;
  all: string;
  market: string;
  any: string;
  export: string;
  local: string;
  both: string;
  moq: string;
  inquire: string;
  results: string;
  none: string;
}

/** Industrial trade directory: category index on the left, ruled product register on the right. */
export function TradeDirectory({ rows, t }: { rows: TradeRow[]; t: TradeStrings }) {
  const [cat, setCat] = useState<string | null>(null);
  const [market, setMarket] = useState<"any" | "export" | "local">("any");

  const cats = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((r) => m.set(r.category, (m.get(r.category) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [rows]);

  const shown = rows.filter(
    (r) => (!cat || r.category === cat) && (market === "any" || r.market === market || r.market === "both"),
  );
  const marketLabel = { local: t.local, export: t.export, both: t.both };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
      <aside className="min-w-0 lg:col-span-3 lg:pr-8">
        <p className="survey text-white/50">{t.categories}</p>
        <ul className="no-scrollbar mt-4 flex gap-2 overflow-x-auto border-white/15 lg:block lg:border-t">
          {[[null, rows.length] as const, ...cats].map(([c, n]) => {
            const on = cat === c;
            return (
              <li key={c ?? "all"} className="shrink-0 lg:border-b lg:border-white/15">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCat(c)}
                  className={cn(
                    "flex w-full items-center justify-between gap-6 whitespace-nowrap border px-3 py-2 text-left text-[14px] transition-colors lg:border-0 lg:px-0 lg:py-3",
                    on ? "border-accent text-white lg:text-accent" : "border-white/20 text-white/70 hover:text-white",
                  )}
                >
                  <span>{c ?? t.all}</span>
                  <span className="tabular text-white/40">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="survey mt-10 text-white/50">{t.market}</p>
        <div className="mt-4 inline-flex border border-white/20">
          {(["any", "export", "local"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={market === m}
              onClick={() => setMarket(m)}
              className={cn("px-4 py-2 text-[13px] transition-colors", market === m ? "bg-white text-ink" : "text-white/70 hover:text-white")}
            >
              {m === "any" ? t.any : m === "export" ? t.export : t.local}
            </button>
          ))}
        </div>
      </aside>

      <div className="min-w-0 lg:col-span-9">
        <p className="survey border-b border-white/30 pb-3 text-white/50" aria-live="polite">
          {shown.length} {t.results}
        </p>
        <ul>
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((r) => (
              <motion.li
                key={r.slug}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="border-b border-white/15"
              >
                <Link href={`/marketplace/${r.slug}`} className="group grid grid-cols-[72px_1fr] items-center gap-x-5 gap-y-2 py-5 md:grid-cols-[96px_1fr_170px_120px] md:gap-x-6">
                  <span className="relative row-span-2 block aspect-square overflow-hidden bg-white/5 md:row-span-1">
                    <Image src={r.image} alt="" fill sizes="96px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                  </span>
                  <span>
                    <span className="survey text-white/45">{r.category}</span>
                    <span className="mt-1 block font-serif text-[20px] font-semibold leading-snug tracking-[-0.02em] text-white transition-colors group-hover:text-accent md:text-[22px]">
                      {r.name}
                    </span>
                    <span className="mt-0.5 block text-[14px] text-white/60">{r.maker}</span>
                  </span>
                  <span className="text-[13px] text-white/70 md:text-[14px]">
                    {r.spec && <span className="block">{r.spec}</span>}
                    {r.moq && <span className="block text-white/50">{t.moq}: {r.moq}</span>}
                  </span>
                  <span className="hidden items-center justify-end gap-3 md:flex">
                    <span className={cn("survey px-2 py-1", r.market === "local" ? "bg-white/10 text-white/70" : "bg-accent/15 text-accent")}>{marketLabel[r.market]}</span>
                    <span aria-hidden className="text-white/50 transition-transform group-hover:translate-x-1 group-hover:text-white">→</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {shown.length === 0 && <p className="py-10 text-[15px] text-white/60">{t.none}</p>}
      </div>
    </div>
  );
}
