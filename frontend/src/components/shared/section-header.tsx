import { Reveal } from "@/components/shared/reveal";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, index, className, light }: { children: React.ReactNode; index?: string; className?: string; light?: boolean }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", light && "text-white/70", className)}>
      {index && <span className={cn("tabular", light ? "text-accent" : "text-leaf")}>{index}</span>}
      {index && <span aria-hidden className={cn("h-px w-6", light ? "bg-white/40" : "bg-rule-strong")} />}
      <span>{children}</span>
    </p>
  );
}

export function SectionHeader({
  eyebrow,
  index,
  title,
  lead,
  action,
  className,
  light,
}: {
  eyebrow: string;
  index?: string;
  title: string;
  lead?: string;
  action?: React.ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <Reveal className={cn("grid gap-6 lg:grid-cols-12 lg:items-end", className)}>
      <div className="lg:col-span-8">
        <Eyebrow index={index} light={light}>{eyebrow}</Eyebrow>
        <h2 className={cn("mt-5 text-[clamp(25px,2.5vw,34px)] md:text-[44px]", light && "text-white")}>{title}</h2>
        {lead && <p className={cn("lead mt-5", light && "text-white/80")}>{lead}</p>}
      </div>
      {action && <div className="lg:col-span-4 lg:justify-self-end">{action}</div>}
    </Reveal>
  );
}
