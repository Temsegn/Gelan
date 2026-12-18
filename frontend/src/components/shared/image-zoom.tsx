"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Shot = { src: string; alt: string };

/** Original file behind a next/image URL, so the full view is sharp. */
function originalSrc(img: HTMLImageElement) {
  const raw = img.currentSrc || img.src;
  try {
    const u = new URL(raw, location.href);
    if (u.pathname.startsWith("/_next/image")) return u.searchParams.get("url") ?? raw;
  } catch {}
  return raw;
}

/** Images that open in the viewer: inside the page body, not part of a link, button or control. */
function zoomable(root: ParentNode): HTMLImageElement[] {
  return Array.from(root.querySelectorAll<HTMLImageElement>("#main img")).filter(
    (img) => !img.closest("a, button, [role=button], [data-no-zoom]") && img.naturalWidth > 80,
  );
}

/**
 * Site-wide photo viewer. Any photograph in the page body opens full screen on click,
 * with an X to close, arrows / ← → to move between the page's photos, and Esc to close.
 */
export function ImageZoom() {
  const [shots, setShots] = useState<Shot[]>([]);
  const [i, setI] = useState<number | null>(null);
  const move = useCallback((d: number) => setI((k) => (k === null ? k : (k + d + shots.length) % shots.length)), [shots.length]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest?.("a, button, input, select, textarea, label, [role=button], [role=dialog]")) return;
      // The photo may sit under a caption or gradient layer: take the image beneath the pointer.
      const img = document.elementsFromPoint(e.clientX, e.clientY).find((el): el is HTMLImageElement => el instanceof HTMLImageElement);
      if (!img) return;
      const list = zoomable(document);
      const at = list.indexOf(img);
      if (at < 0) return;
      e.preventDefault();
      setShots(list.map((m) => ({ src: originalSrc(m), alt: m.alt })));
      setI(at);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (i === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setI(null);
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
  }, [i, move]);

  const shot = i === null ? null : shots[i];
  return (
    <AnimatePresence>
      {shot && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={shot.alt || "Photo"}
          className="fixed inset-0 z-[200] flex flex-col bg-[#0b0f0d]/95 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setI(null)}
        >
          <div className="flex items-center justify-between px-4 py-3 text-white/80 md:px-6">
            <span className="text-[13px] tabular-nums">{shots.length > 1 ? `${i! + 1} / ${shots.length}` : ""}</span>
            <button type="button" onClick={() => setI(null)} className="rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20" aria-label="Close">
              <X className="size-5" />
            </button>
          </div>
          <div className="relative flex-1" onClick={(e) => e.stopPropagation()}>
            <AnimatePresence mode="wait">
              <motion.img
                key={shot.src + i}
                src={shot.src}
                alt={shot.alt}
                className="absolute inset-0 m-auto max-h-full max-w-[calc(100%-2rem)] object-contain md:max-w-[calc(100%-10rem)]"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              />
            </AnimatePresence>
            {shots.length > 1 && (
              <>
                <button type="button" onClick={() => move(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:left-5" aria-label="Previous photo">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={() => move(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:right-5" aria-label="Next photo">
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>
          <p className="min-h-6 px-4 py-4 text-center text-[14px] text-white/85" onClick={(e) => e.stopPropagation()}>
            {shot.alt}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
