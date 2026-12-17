import { cn } from "@/lib/utils";

/** Survey-style section marker: index, hairline, label. Used to pace the homepage. */
export function SectionMark({ index, label, light, className }: { index: string; label: string; light?: boolean; className?: string }) {
  return (
    <p className={cn("survey flex items-center gap-4", light ? "text-white/60" : "text-subtle", className)}>
      <span className={light ? "text-accent" : "text-leaf"}>{index}</span>
      <span aria-hidden className={cn("h-px w-12", light ? "bg-white/30" : "bg-rule-strong")} />
      <span>{label}</span>
    </p>
  );
}
