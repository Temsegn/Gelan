"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

export interface GalleryItem {
  src: string;
  caption: string;
}

/** Bento photo grid with a keyboard-accessible lightbox (←/→ to move, Esc to close). */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const n = items.length;
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, move]);

  // Every 6 items: one large tile, then a tall tile, then four regular tiles.
  const span = (i: number) => {
    const k = i % 6;
    if (k === 0) return "col-span-2 row-span-2";
    if (k === 3) return "md:row-span-2";
    return "";
  };

  return (
    <>
      <ul className="grid grid-flow-dense auto-rows-[160px] grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-3">
        {items.map((it, i) => (
          <li key={it.src + i} className={span(i)}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block size-full overflow-hidden rounded-lg bg-paper text-left shadow-[0_1px_2px_rgba(16,24,20,.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              aria-label={`Open photo: ${it.caption}`}
            >
              <Image
                src={it.src}
                alt={it.caption}
                fill
                sizes={i % 6 === 0 ? "(min-width:768px) 66vw, 100vw" : "(min-width:768px) 33vw, 50vw"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-80 transition-opacity group-hover:opacity-100" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 md:p-4">
                <span className="text-[13px] font-medium leading-snug text-white md:text-[14px]">{it.caption}</span>
                <Expand aria-hidden className="size-4 shrink-0 text-white/80 opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={items[open].caption}
            className="fixed inset-0 z-[100] flex flex-col bg-[#0b0f0d]/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <div className="flex items-center justify-between px-4 py-3 text-white/80 md:px-6">
              <span className="text-[13px] tabular-nums">
                {open + 1} / {n}
              </span>
              <button type="button" onClick={() => setOpen(null)} className="rounded-full p-2 hover:bg-white/10" aria-label="Close">
                <X className="size-5" />
              </button>
            </div>
            <div className="relative flex-1" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={open}
                  className="absolute inset-0 mx-4 md:mx-20"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <Image src={items[open].src} alt={items[open].caption} fill sizes="100vw" className="object-contain" />
                </motion.div>
              </AnimatePresence>
              <button type="button" onClick={() => move(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:left-5" aria-label="Previous photo">
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" onClick={() => move(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:right-5" aria-label="Next photo">
                <ChevronRight className="size-5" />
              </button>
            </div>
            <p className="px-4 py-4 text-center text-[14px] text-white/85 md:py-5" onClick={(e) => e.stopPropagation()}>
              {items[open].caption}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
