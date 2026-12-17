import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Secondary action: text link with underline draw and arrow nudge. */
export function ArrowLink({
  href,
  children,
  className,
  light,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "arrow-nudge inline-flex items-center gap-2 text-[15px] font-medium",
        light ? "text-white" : "text-primary",
        className,
      )}
    >
      <span className="link-draw pb-0.5">{children}</span>
      <span aria-hidden className="arrow">→</span>
    </Link>
  );
}
