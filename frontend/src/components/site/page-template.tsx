import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/shared/photo";
import { LeafMark } from "@/components/shared/leaf-mark";
import { Eyebrow } from "@/components/shared/section-header";
import { mainNav } from "@/lib/nav";
import { photoAvailable } from "@/lib/photos.server";
import { cn, loc } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

/** Inner page header: breadcrumb, eyebrow, serif H1, lead, optional 21:9 image. */
export function PageHero({ crumbs, eyebrow, title, lead, image, children }: { crumbs: Crumb[]; eyebrow?: string; title: string; lead?: string; image?: { src: string; alt: string; brief: string }; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-rule bg-paper">
      <LeafMark className="absolute -right-10 -top-16 hidden w-[300px] md:block lg:w-[360px]" />
      <div className="container-gg relative pb-14 pt-10 lg:pb-20 lg:pt-12">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
            <li>
              <Link href="/" className="hover:text-ink">Home</Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <ChevronRight aria-hidden className="size-3" />
                {c.href && i < crumbs.length - 1 ? (
                  <Link href={c.href} className="hover:text-ink">{c.label}</Link>
                ) : (
                  <span aria-current="page" className="text-ink">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-10 max-w-[900px]">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="mt-5 text-[38px] leading-[1.1] md:text-[52px]">{title}</h1>
          {lead && <p className="lead mt-6">{lead}</p>}
          {children}
        </div>
      </div>
      {image && (
        <div className="container-gg pb-0">
          <Photo src={image.src} alt={image.alt} brief={image.brief} available={photoAvailable(image.src)} ratio="21/9" sizes="(min-width: 1320px) 1320px, 100vw" className="-mb-px" />
        </div>
      )}
    </section>
  );
}

/** Section siblings from the main navigation, for the side rail. */
export function sectionLinks(href: string, locale: string) {
  const item = mainNav.find((n) => href === n.href || href.startsWith(n.href + "/"));
  if (!item) return null;
  return { title: loc(item.label, locale), links: item.groups.flatMap((g) => g.links).map((l) => ({ label: loc(l.label, locale), href: l.href })) };
}

/** 8-column main + sticky 4-column rail. */
export function WithRail({ children, rail }: { children: React.ReactNode; rail: React.ReactNode }) {
  return (
    <div className="container-gg grid gap-14 py-16 lg:grid-cols-12 lg:gap-6 lg:py-20">
      <div className="min-w-0 lg:col-span-8 lg:pr-12">{children}</div>
      <aside className="lg:col-span-4">
        <div className="space-y-8 lg:sticky lg:top-28">{rail}</div>
      </aside>
    </div>
  );
}

export function RailNav({ title, links, current }: { title: string; links: { label: string; href: string }[]; current: string }) {
  return (
    <nav aria-label={title}>
      <p className="eyebrow">{title}</p>
      <ul className="mt-4 border-t border-ink">
        {links.map((l) => {
          const active = l.href.split("?")[0] === current;
          return (
            <li key={l.href + l.label} className="border-b border-rule">
              <Link href={l.href} aria-current={active ? "page" : undefined} className={cn("block py-2.5 text-[15px] transition-colors", active ? "font-medium text-primary" : "text-ink-soft hover:text-ink")}>
                {active && <span aria-hidden className="mr-2 inline-block h-px w-3 bg-primary align-middle" />}
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function RailCta({ title = "Talk to the investment office", body = "Questions about space, sectors or procedures? Submit an inquiry and receive a reference number to track the response.", href = "/investment/inquiry", label = "Make an inquiry" }: { title?: string; body?: string; href?: string; label?: string }) {
  return (
    <div className="bg-primary p-7 text-white">
      <p className="font-serif text-[22px] font-semibold leading-snug">{title}</p>
      <p className="mt-3 text-[14px] leading-relaxed text-white/80">{body}</p>
      <Button asChild variant="accent" size="md" className="mt-6">
        <Link href={href}>
          {label} <span aria-hidden className="arrow">→</span>
        </Link>
      </Button>
    </div>
  );
}

export function RailFacts({ title, items }: { title: string; items: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="border border-rule p-6">
      <p className="eyebrow">{title}</p>
      <dl className="mt-4">
        {items.map((i) => (
          <div key={i.label} className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5 last:border-0">
            <dt className="text-[13px] text-muted">{i.label}</dt>
            <dd className="text-right text-[15px] font-medium tabular">{i.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
