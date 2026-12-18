import { cn } from "@/lib/utils";

/**
 * PROVISIONAL wordmark. Replace with the official logo (public/brand/logo.svg)
 * once supplied by the park administration.
 */
export function Logo({ light, compact, name }: { light?: boolean; compact?: boolean; name: string }) {
  // Two-line wordmark in every language: the place name, then "Industrial Park" as a small caption.
  const [first, sub] = splitName(name);
  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden
        className={cn(
          "grid shrink-0 place-items-center font-serif font-semibold transition-all duration-200",
          compact ? "size-9 text-[15px]" : "size-11 text-[17px]",
          light ? "bg-white" : "bg-primary text-white",
        )}
        style={light ? { color: "#0f4a2a" } : undefined}
      >
        GG
      </span>
      <span className={cn("leading-none", light ? "text-white" : "text-ink")}>
        <span className="block font-serif text-[19px] font-semibold tracking-[-0.01em]">{first}</span>
        {sub && (
          <span className={cn("mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.2em]", light ? "text-white/60" : "text-muted")}>
            {sub}
          </span>
        )}
      </span>
    </span>
  );
}

function splitName(name: string): [string, string] {
  let m = name.match(/^(.*?)\s+(Industrial Park|ኢንዱስትሪ ፓርክ)$/);
  if (m) return [m[1], m[2]];
  m = name.match(/^(Paarkii Industirii)\s+(.*)$/);
  if (m) return [m[2], m[1]];
  return [name, ""];
}
