"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/utils";

export interface SectorRow {
  slug: string;
  name: string;
  summary: string;
  image: string;
  brief: string;
  available: boolean;
  priority: boolean;
}

/**
 * Lead image tile on the left that previews whichever sector row is hovered/focused on the right.
 * The hover preview is purposeful: it shows the sector being considered.
 */
export function SectorsExplorer({ rows, placeholderLabel, priorityLabel }: { rows: SectorRow[]; placeholderLabel: string; priorityLabel: string }) {
  const [active, setActive] = useState(0);
  const current = rows[active];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <div className="hidden lg:col-span-5 lg:block lg:pr-10">
        <Link href={`/sectors/${current.slug}`} className="group sticky top-32 block" tabIndex={-1} aria-hidden>
          <div className="relative">
            {rows.map((r, i) => (
              <div
                key={r.slug}
                className={cn("transition-opacity duration-300", i === active ? "relative opacity-100" : "absolute inset-0 opacity-0")}
              >
                <Photo src={r.image} alt={r.name} brief={r.brief} available={r.available} ratio="4/5" sizes="40vw" placeholderLabel={placeholderLabel} />
              </div>
            ))}
          </div>
          <p className="mt-5 font-serif text-[22px] font-semibold leading-snug">{current.name}</p>
        </Link>
      </div>

      <ul className="border-t border-ink lg:col-span-7">
        {rows.map((r, i) => (
          <li key={r.slug} className="border-b border-rule-strong">
            <Link
              href={`/sectors/${r.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="arrow-nudge group grid grid-cols-[1fr_auto] items-start gap-6 py-7 md:py-8"
            >
              <span>
                <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span
                    className={cn(
                      "font-serif text-[22px] font-semibold leading-snug transition-colors md:text-[26px]",
                      i === active ? "text-primary" : "text-ink",
                    )}
                  >
                    {r.name}
                  </span>
                  {r.priority && <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-leaf">{priorityLabel}</span>}
                </span>
                <span className="mt-2 block max-w-[58ch] text-[15px] leading-relaxed text-muted">{r.summary}</span>
              </span>
              <span aria-hidden className="arrow mt-2 text-[20px] text-ink">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
