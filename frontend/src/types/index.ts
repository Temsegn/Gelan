/**
 * Domain types — this is the contract the NestJS backend will implement.
 * Translatable text uses `LocalizedText`; English is always present and is the fallback.
 */
import type { Locale } from "@/i18n/routing";

export type LocalizedText = { en: string } & Partial<Record<Exclude<Locale, "en">, string>>;

/** A figure that must be verified by park administration before public display. */
export interface Fact {
  id: string;
  label: LocalizedText;
  value: string;
  unit?: string;
  note?: LocalizedText;
  verified: boolean;
}

export type ImageSlot = {
  /** Path under /public; may not exist yet — the Photo component handles that. */
  src: string;
  alt: LocalizedText;
  /** Describes what photograph is required, shown on the placeholder. */
  brief: string;
};

export interface Sector {
  slug: string;
  name: LocalizedText;
  summary: LocalizedText;
  overview: LocalizedText;
  activities: LocalizedText[];
  requirements: LocalizedText[];
  image: ImageSlot;
  priority: boolean;
}

export type ShedStatus = "available" | "reserved" | "occupied" | "under-construction";

export interface Shed {
  id: string;
  code: string;
  phase: 1 | 2 | 3;
  zone: string;
  areaSqm: number;
  plotSqm: number;
  heightM: number;
  powerKva: number;
  craneReady: boolean;
  status: ShedStatus;
  suitableFor: string[]; // sector slugs
  tenantId?: string;
  verified: boolean;
}

export interface InfrastructureItem {
  slug: string;
  name: LocalizedText;
  summary: LocalizedText;
  specs: { label: LocalizedText; value: string; verified: boolean }[];
  image: ImageSlot;
}

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  sector: string;
  country: string;
  description: LocalizedText;
  shedCode?: string;
  website?: string;
  email?: string;
  phone?: string;
  employeesBand?: string;
  since: number;
  approved: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  tenantId: string;
  category: string;
  market: "local" | "export" | "both";
  description: LocalizedText;
  specs: { label: string; value: string }[];
  moq?: string;
  image: ImageSlot;
}

export type NewsKind = "news" | "announcement" | "press" | "event";

export interface NewsItem {
  id: string;
  slug: string;
  kind: NewsKind;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  date: string; // ISO
  category: string;
  image?: ImageSlot;
  eventDate?: string;
  location?: string;
}

export interface Tender {
  id: string;
  ref: string;
  title: LocalizedText;
  category: string;
  published: string;
  deadline: string;
  status: "open" | "closed" | "awarded" | "cancelled";
}

export interface DocumentFile {
  id: string;
  title: LocalizedText;
  category: string;
  fileType: "PDF" | "DOCX" | "XLSX";
  sizeKb: number;
  published: string;
}

export interface Faq {
  id: string;
  topic: "investment" | "tenants" | "marketplace" | "general";
  q: LocalizedText;
  a: LocalizedText;
}

export interface Advantage {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
}

export interface PortalLink {
  id: string;
  name: LocalizedText;
  audience: LocalizedText;
  description: LocalizedText;
  href: string;
}

export interface Department {
  id: string;
  name: LocalizedText;
  email: string;
  phone: string;
}
