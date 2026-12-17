"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeMeta, locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ label, className, align = "end" }: { label: string; className?: string; align?: "start" | "end" }) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`${label}: ${localeMeta[locale].native}`}
        className={cn("inline-flex items-center gap-1.5 outline-none", pending && "opacity-60", className)}
      >
        <Globe aria-hidden className="size-3.5" strokeWidth={1.5} />
        <span>{localeMeta[locale].native}</span>
        <ChevronDown aria-hidden className="size-3" strokeWidth={1.5} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={8}
          className="z-[60] min-w-[220px] border border-rule bg-white py-1.5 text-ink shadow-float"
        >
          <DropdownMenu.Label className="px-4 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
            {label}
          </DropdownMenu.Label>
          {locales.map((l) => (
            <DropdownMenu.Item
              key={l}
              lang={l}
              onSelect={() => startTransition(() => router.replace(pathname, { locale: l }))}
              className="flex cursor-pointer items-center justify-between gap-6 px-4 py-2 text-[14px] outline-none data-[highlighted]:bg-paper"
            >
              <span>
                {localeMeta[l].native}
                {l !== "en" && <span className="ml-2 text-[12px] text-subtle">{localeMeta[l].label}</span>}
              </span>
              {l === locale && <Check aria-hidden className="size-4 text-primary" strokeWidth={1.75} />}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
