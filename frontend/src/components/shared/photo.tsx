import { FadeImage } from "@/components/shared/fade-image";
import { photoCredits } from "@/lib/photo-credits";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";

const ratios = {
  "21/9": "aspect-[21/9]",
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "4/5": "aspect-[4/5]",
  "3/2": "aspect-[3/2]",
  "1/1": "aspect-square",
  fill: "absolute inset-0",
} as const;

export interface PhotoProps {
  src: string;
  alt: string;
  /** What the photograph should show — displayed on the placeholder. */
  brief?: string;
  available: boolean;
  ratio?: keyof typeof ratios;
  tone?: "light" | "dark";
  priority?: boolean;
  sizes?: string;
  className?: string;
  placeholderLabel?: string;
  /** Hide the licence credit line (only where credit is shown elsewhere on the page). */
  hideCredit?: boolean;
}

/**
 * Photograph slot. Renders the real image when supplied; otherwise a flat, clearly-labelled
 * placeholder so the demo never presents another site's photograph as Gelan Gura.
 */
export function Photo({
  src,
  alt,
  brief,
  available,
  ratio = "16/9",
  tone = "light",
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  className,
  placeholderLabel = "Photograph required",
  hideCredit,
}: PhotoProps) {
  const credit = available ? photoCredits[src] : undefined;
  return (
    <div className={cn("img-frame bg-[#dfe9da]", ratios[ratio], tone === "dark" && "bg-primary-deep", className)}>
      {available ? (
        <>
          <FadeImage src={src} alt={credit ? `${alt} — ${credit.caption}` : alt} fill priority={priority} sizes={sizes} className="object-cover" />
          {credit && !hideCredit && (
            <span
              className="absolute bottom-0 right-0 z-10 max-w-full truncate bg-ink/55 px-2 py-1 text-[10px] leading-none text-white/80"
              title={credit.license ? `${credit.caption}. Photo: ${credit.author}, ${credit.license}. Illustrative — not Gelan Gura Industrial Park.` : `${credit.caption}. Original illustration — not a photograph of the park.`}
            >
              {[credit.caption, credit.author, credit.license].filter(Boolean).join(" · ")}
            </span>
          )}
        </>
      ) : (
        <div
          role="img"
          aria-label={alt}
          className={cn(
            "img-fill absolute inset-0 flex flex-col justify-end p-5",
            tone === "dark" ? "text-white/45" : "text-ink/45",
          )}
        >
          {/* Fine survey grid — the only texture used, and only on empty photo slots */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                tone === "dark"
                  ? "linear-gradient(rgb(255 255 255 / .06) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / .06) 1px, transparent 1px)"
                  : "linear-gradient(rgb(17 20 24 / .07) 1px, transparent 1px), linear-gradient(90deg, rgb(17 20 24 / .07) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div className="relative flex items-start gap-2 text-[11px] leading-snug">
            <Camera aria-hidden className="mt-px size-3.5 shrink-0" strokeWidth={1.5} />
            <span>
              <span className="block font-semibold uppercase tracking-[0.14em]">{placeholderLabel}</span>
              {brief && <span className="mt-0.5 block normal-case tracking-normal">{brief}</span>}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
