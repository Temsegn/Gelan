import type { Advantage, Department, Fact, PortalLink } from "@/types";

/**
 * SAMPLE DATA — every figure below is a placeholder pending verification
 * by the park administration (verified: false).
 */
export const parkFacts: Fact[] = [
  {
    id: "location",
    label: { en: "Location", am: "አካባቢ" },
    value: "Gelan, Oromia",
    note: { en: "Addis Ababa–Adama corridor", am: "አዲስ አበባ–አዳማ ኮሪደር" },
    verified: false,
  },
  {
    id: "land",
    label: { en: "Total developed land", am: "አጠቃላይ የለማ መሬት" },
    value: "212",
    unit: "ha",
    verified: false,
  },
  {
    id: "sheds",
    label: { en: "Factory sheds", am: "የፋብሪካ ሼዶች" },
    value: "24",
    note: { en: "Phase I", am: "ምዕራፍ 1" },
    verified: false,
  },
  {
    id: "phase",
    label: { en: "Development status", am: "የልማት ደረጃ" },
    value: "Phase I",
    note: { en: "Operational", am: "በሥራ ላይ" },
    verified: false,
  },
];

export const advantages: Advantage[] = [
  {
    id: "location",
    title: { en: "Strategic location", am: "ስትራቴጂካዊ አቀማመጥ" },
    body: {
      en: "Situated on the Addis Ababa–Adama corridor, with road access towards the national capital, Bole International Airport and the Addis Ababa–Djibouti trade route.",
      am: "በአዲስ አበባ–አዳማ ኮሪደር ላይ የሚገኝ ሲሆን ወደ ዋና ከተማዋ፣ ቦሌ ዓለም አቀፍ አውሮፕላን ማረፊያ እና የአዲስ አበባ–ጅቡቲ የንግድ መስመር የመንገድ ተደራሽነት አለው።",
    },
  },
  {
    id: "infrastructure",
    title: { en: "Ready infrastructure and utilities", am: "ዝግጁ መሠረተ ልማት እና አገልግሎቶች" },
    body: {
      en: "Serviced plots and pre-built factory sheds with power, industrial water, internal roads, wastewater treatment and telecommunications.",
      am: "መብራት፣ የኢንዱስትሪ ውሃ፣ የውስጥ መንገዶች፣ የፍሳሽ ማጣሪያ እና ቴሌኮሙኒኬሽን ያላቸው የተዘጋጁ ቦታዎች እና ሼዶች።",
    },
  },
  {
    id: "opportunities",
    title: { en: "Defined investment opportunities", am: "የተለዩ የኢንቨስትመንት ዕድሎች" },
    body: {
      en: "Clear allocation of sheds and land for priority sectors, from agro-processing to light manufacturing and assembly.",
      am: "ከግብርና ምርት ማቀነባበሪያ እስከ ቀላል ማኑፋክቸሪንግ ላሉ ቅድሚያ ዘርፎች ግልጽ የሼድ እና የመሬት ድልድል።",
    },
  },
  {
    id: "environment",
    title: { en: "An organised manufacturing environment", am: "የተደራጀ የማምረቻ ከባቢ" },
    body: {
      en: "Shared services, security and estate management that let manufacturers focus on production.",
      am: "አምራቾች በምርት ላይ እንዲያተኩሩ የሚያስችሉ የጋራ አገልግሎቶች፣ ጥበቃ እና የይዞታ አስተዳደር።",
    },
  },
  {
    id: "facilitation",
    title: { en: "Business facilitation", am: "የንግድ ማመቻቸት" },
    body: {
      en: "A one-stop service for registration, licensing, allocation, utility connections and aftercare — from first inquiry to production.",
      am: "ከመጀመሪያ ጥያቄ እስከ ምርት ድረስ ለምዝገባ፣ ፈቃድ፣ ድልድል፣ የአገልግሎት ግንኙነት እና ድህረ-እንክብካቤ የአንድ መስኮት አገልግሎት።",
    },
  },
];

export const portals: PortalLink[] = [
  {
    id: "investor",
    name: { en: "Investor Portal", am: "የባለሀብቶች ፖርታል" },
    audience: { en: "Prospective and registered investors", am: "ባለሀብቶች" },
    description: {
      en: "Register, submit inquiries and applications, upload documents and track status.",
      am: "ይመዝገቡ፣ ጥያቄ እና ማመልከቻ ያስገቡ፣ ሰነዶችን ይጫኑ እና ሁኔታውን ይከታተሉ።",
    },
    href: "/portal/investor",
  },
  {
    id: "tenant",
    name: { en: "Tenant Portal", am: "የተከራዮች ፖርታል" },
    audience: { en: "Companies operating in the park", am: "በፓርኩ ውስጥ የሚሠሩ ድርጅቶች" },
    description: {
      en: "Request utilities and maintenance, manage your profile and receive notices.",
      am: "የአገልግሎት እና የጥገና ጥያቄ ያቅርቡ፣ መገለጫዎን ያስተዳድሩ።",
    },
    href: "/portal/tenant",
  },
  {
    id: "marketplace",
    name: { en: "B2B Marketplace", am: "የንግድ-ለንግድ ገበያ" },
    audience: { en: "Manufacturers, suppliers and buyers", am: "አምራቾች፣ አቅራቢዎች እና ገዢዎች" },
    description: {
      en: "Discover products made in the park and send business inquiries.",
      am: "በፓርኩ የሚመረቱ ምርቶችን ያግኙ እና የንግድ ጥያቄ ይላኩ።",
    },
    href: "/marketplace",
  },
  {
    id: "helpdesk",
    name: { en: "Helpdesk", am: "የእገዛ ዴስክ" },
    audience: { en: "Investors, tenants and the public", am: "ለሁሉም" },
    description: {
      en: "Submit an inquiry or complaint and follow it to resolution.",
      am: "ጥያቄ ወይም ቅሬታ ያስገቡ እና እስከ መፍትሄ ይከታተሉ።",
    },
    href: "/helpdesk",
  },
  {
    id: "employee",
    name: { en: "Employee Portal", am: "የሠራተኞች ፖርታል" },
    audience: { en: "Park staff only", am: "ለፓርኩ ሠራተኞች ብቻ" },
    description: {
      en: "Internal notices, staff directory, leave requests and documents.",
      am: "የውስጥ ማስታወቂያዎች፣ የሠራተኞች ማውጫ እና የፈቃድ ጥያቄዎች።",
    },
    href: "/portal/employee",
  },
];

export const departments: Department[] = [
  { id: "investment", name: { en: "Investment Promotion & Facilitation", am: "የኢንቨስትመንት ማስተዋወቅ እና ማመቻቸት" }, email: "investment@gelangura.example", phone: "+251 11 000 0101" },
  { id: "tenant", name: { en: "Tenant Services & Aftercare", am: "የተከራዮች አገልግሎት" }, email: "tenants@gelangura.example", phone: "+251 11 000 0102" },
  { id: "infrastructure", name: { en: "Infrastructure & Utilities", am: "መሠረተ ልማት እና አገልግሎቶች" }, email: "utilities@gelangura.example", phone: "+251 11 000 0103" },
  { id: "communications", name: { en: "Communications & Media", am: "ኮሙኒኬሽን" }, email: "media@gelangura.example", phone: "+251 11 000 0104" },
];

export const contact = {
  address: { en: "Gelan Gura Industrial Park, Gelan, Oromia, Ethiopia", am: "ገላን ጉራ ኢንዱስትሪ ፓርክ፣ ገላን፣ ኦሮሚያ፣ ኢትዮጵያ" },
  poBox: "P.O. Box —",
  phone: "+251 11 000 0100",
  email: "info@gelangura.example",
  hours: { en: "Monday – Friday, 8:30 – 17:30", am: "ሰኞ – ዓርብ፣ 2:30 – 11:30" },
  /** Approximate — must be replaced with surveyed coordinates. */
  coordinates: { lat: 8.835, lng: 38.83, verified: false },
};
