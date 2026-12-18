import { defineRouting } from "next-intl/routing";

export const locales = ["en", "am", "om"] as const;
export type Locale = (typeof locales)[number];

export const localeMeta: Record<Locale, { label: string; native: string; dir: "ltr" | "rtl"; ethiopic: boolean }> = {
  en: { label: "English", native: "English", dir: "ltr", ethiopic: false },
  am: { label: "Amharic", native: "አማርኛ", dir: "ltr", ethiopic: true },
  om: { label: "Afaan Oromo", native: "Afaan Oromoo", dir: "ltr", ethiopic: false },
};

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
});
