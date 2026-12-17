import { cn } from "@/lib/utils";

/** Small marker on figures that are not yet verified by park administration. */
export function SampleMark({ label, className, light }: { label: string; className?: string; light?: boolean }) {
  return (
    <span
      title={label}
      className={cn(
        "inline-flex items-center gap-1 align-middle text-[10px] font-semibold uppercase tracking-[0.12em]",
        light ? "text-white/60" : "text-subtle",
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", light ? "bg-white/50" : "bg-warning")} />
      {label}
    </span>
  );
}
