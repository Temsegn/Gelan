import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "@/i18n/routing";
import type { LocalizedText } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Resolve localized content, falling back to English. */
export function loc(text: LocalizedText | undefined, locale: string): string {
  if (!text) return "";
  return (text as Record<string, string | undefined>)[locale] ?? text.en;
}

/** True when the requested locale has no translation and English is shown instead. */
export function isFallback(text: LocalizedText, locale: string): boolean {
  return locale !== "en" && !(text as Record<string, string | undefined>)[locale];
}

const dateLocaleMap: Record<Locale, string> = {
  en: "en-GB",
  am: "am-ET",
  om: "om-ET",
  so: "so-ET",
  aa: "en-GB",
  ti: "ti-ET",
};

export function formatDate(iso: string, locale: string, opts?: Intl.DateTimeFormatOptions) {
  const tag = dateLocaleMap[locale as Locale] ?? "en-GB";
  try {
    return new Intl.DateTimeFormat(tag, opts ?? { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
  } catch {
    return new Intl.DateTimeFormat("en-GB", opts ?? { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
  }
}

export function formatNumber(n: number, locale = "en") {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "en-US").format(n);
}

/** Demo mode shows sample figures with a marker; production hides unverified figures. */
export const SHOW_UNVERIFIED = process.env.NEXT_PUBLIC_SHOW_UNVERIFIED !== "false";
