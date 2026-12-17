import { cn } from "@/lib/utils";

const LEAF = "M0,-100 C58,-58 58,58 0,100 C-58,58 -58,-58 0,-100 Z";

/**
 * Brand leaf cluster (forest, leaf and lime), taken from the brand reference.
 * Decorative only. Drifts very slowly; motion is disabled for reduced-motion users.
 */
export function LeafMark({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const vein = tone === "dark" ? "rgb(255 255 255 / .18)" : "rgb(245 251 241 / .55)";
  return (
    <svg aria-hidden viewBox="0 0 320 320" className={cn("pointer-events-none select-none", className)}>
      <g className="leaf-drift" style={{ transformOrigin: "260px 60px" }}>
        <g transform="translate(205 120) rotate(-38) scale(1.25)">
          <path d={LEAF} fill="#0f4a2a" />
          <path d="M0,-92 L0,92" stroke={vein} strokeWidth="2" />
        </g>
        <g transform="translate(262 70) rotate(-62) scale(0.95)">
          <path d={LEAF} fill="#2f8b4a" />
          <path d="M0,-88 L0,88" stroke={vein} strokeWidth="2" />
        </g>
        <g transform="translate(150 40) rotate(-82) scale(0.62)">
          <path d={LEAF} fill="#9bd26c" />
          <path d="M0,-86 L0,86" stroke="rgb(15 74 42 / .25)" strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
}
