import { cn } from "@/lib/utils";

/**
 * PROVISIONAL wordmark. Replace with the official logo (public/brand/logo.svg)
 * once supplied by the park administration.
 */
export function Logo({ light, compact, name }: { light?: boolean; compact?: boolean; name: string }) {
  const [first, ...rest] = name.split(" Industrial Park");
  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden
        className={cn(
          "grid shrink-0 place-items-center font-serif font-semibold transition-all duration-200",
          compact ? "size-9 text-[15px]" : "size-11 text-[17px]",
          light ? "bg-white text-primary" : "bg-primary text-white",
        )}
      >
        GG
      </span>
      <span className={cn("leading-none", light ? "text-white" : "text-ink")}>
        <span className="block font-serif text-[19px] font-semibold tracking-[-0.01em]">{rest.length ? first : name}</span>
        {rest.length > 0 && (
          <span className={cn("mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.2em]", light ? "text-white/60" : "text-muted")}>
            Industrial Park
          </span>
        )}
      </span>
    </span>
  );
}
