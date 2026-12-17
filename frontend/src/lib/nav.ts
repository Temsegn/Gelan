/**
 * Main navigation — mirrors the approved sitemap. Will be served by the CMS menu builder.
 */
import type { LocalizedText } from "@/types";

export interface NavLink {
  label: LocalizedText;
  href: string;
  desc?: LocalizedText;
}
export interface NavGroup {
  title: LocalizedText;
  links: NavLink[];
}
export interface NavItem {
  id: string;
  label: LocalizedText;
  href: string;
  groups: NavGroup[];
  featured?: { title: LocalizedText; body: LocalizedText; href: string; image: string; brief: string };
  /** Hidden from the main bar on narrower desktop widths. */
  secondary?: boolean;
  /** Not shown in the desktop main bar (reachable from the utility bar); kept in mobile menu. */
  utility?: boolean;
}

const L = (en: string, am?: string): LocalizedText => (am ? { en, am } : { en });

export const mainNav: NavItem[] = [
  {
    id: "about",
    label: L("About", "ስለ ፓርኩ"),
    href: "/about",
    secondary: true,
    groups: [
      {
        title: L("The Park", "ፓርኩ"),
        links: [
          { label: L("Park Overview", "አጠቃላይ እይታ"), href: "/about", desc: L("Who we are and what we do") },
          { label: L("Background and Establishment", "ዳራ እና አመሠራረት"), href: "/about/background" },
          { label: L("Vision, Mission and Values", "ራዕይ፣ ተልዕኮ እና እሴቶች"), href: "/about/vision-mission" },
          { label: L("Strategic Objectives", "ስትራቴጂካዊ ዓላማዎች"), href: "/about/objectives" },
        ],
      },
      {
        title: L("Organisation", "አደረጃጀት"),
        links: [
          { label: L("Management and Structure", "አመራር እና መዋቅር"), href: "/about/management" },
          { label: L("Development Phases", "የልማት ምዕራፎች"), href: "/about/development-phases" },
          { label: L("Policies and Regulations", "ፖሊሲዎች እና ደንቦች"), href: "/about/policies" },
        ],
      },
      {
        title: L("Location", "አካባቢ"),
        links: [{ label: L("Location and Accessibility", "አካባቢ እና ተደራሽነት"), href: "/about/location", desc: L("Corridor, distances and access routes") }],
      },
    ],
    featured: { title: L("Location and Accessibility"), body: L("On the Addis Ababa–Adama industrial corridor."), href: "/about/location", image: "/images/aerial.jpg", brief: "Aerial view of the park" },
  },
  {
    id: "investment",
    label: L("Invest", "ኢንቨስትመንት"),
    href: "/investment",
    groups: [
      {
        title: L("Why Gelan Gura", "ለምን ገላን ጉራ"),
        links: [
          { label: L("Why Invest", "ለምን ኢንቨስት ያደርጋሉ"), href: "/investment" },
          { label: L("Priority Sectors", "ቅድሚያ ዘርፎች"), href: "/investment/priority-sectors" },
          { label: L("Investment Incentives", "የኢንቨስትመንት ማበረታቻዎች"), href: "/investment/incentives" },
        ],
      },
      {
        title: L("Opportunities", "ዕድሎች"),
        links: [
          { label: L("Investment Opportunities", "የኢንቨስትመንት ዕድሎች"), href: "/investment/opportunities" },
          { label: L("Available Factory Sheds", "ያሉ የፋብሪካ ሼዶች"), href: "/investment/sheds", desc: L("Live availability by size and phase") },
          { label: L("Land and Facilities", "መሬት እና ተቋማት"), href: "/investment/land" },
        ],
      },
      {
        title: L("How to Invest", "እንዴት ኢንቨስት ማድረግ"),
        links: [
          { label: L("Investment Procedures", "የኢንቨስትመንት ሂደቶች"), href: "/investment/procedures" },
          { label: L("Eligibility and Requirements", "የብቁነት መስፈርቶች"), href: "/investment/eligibility" },
          { label: L("Submit an Inquiry", "ጥያቄ ያስገቡ"), href: "/investment/inquiry" },
          { label: L("Track an Application", "ማመልከቻ ይከታተሉ"), href: "/track" },
          { label: L("Investor FAQ", "ተደጋጋሚ ጥያቄዎች"), href: "/investment/faq" },
        ],
      },
    ],
    featured: { title: L("Available Factory Sheds", "ያሉ የፋብሪካ ሼዶች"), body: L("Phase I sheds from 1,100 m², ready for fit-out."), href: "/investment/sheds", image: "/images/infra-sheds.jpg", brief: "Row of factory sheds" },
  },
  {
    id: "infrastructure",
    label: L("Infrastructure", "መሠረተ ልማት"),
    href: "/infrastructure",
    groups: [
      {
        title: L("Buildings and Layout", "ሕንፃዎች እና አቀማመጥ"),
        links: [
          { label: L("Factory Sheds", "የፋብሪካ ሼዶች"), href: "/infrastructure/buildings" },
          { label: L("Industrial Park Layout", "የፓርኩ አቀማመጥ"), href: "/infrastructure/layout", desc: L("Interactive site plan") },
          { label: L("Common Facilities", "የጋራ ተቋማት"), href: "/infrastructure/common-facilities" },
          { label: L("Development Plan", "የልማት ዕቅድ"), href: "/infrastructure/development-plan" },
        ],
      },
      {
        title: L("Utilities", "አገልግሎቶች"),
        links: [
          { label: L("Electricity and Power", "ኤሌክትሪክ"), href: "/infrastructure/power" },
          { label: L("Industrial Water", "የኢንዱስትሪ ውሃ"), href: "/infrastructure/water" },
          { label: L("Wastewater Treatment", "የፍሳሽ ማጣሪያ"), href: "/infrastructure/wastewater" },
          { label: L("Telecommunications", "ቴሌኮሙኒኬሽን"), href: "/infrastructure/telecom" },
        ],
      },
      {
        title: L("Access and Safety", "ተደራሽነት እና ደህንነት"),
        links: [
          { label: L("Roads and Transport", "መንገዶች"), href: "/infrastructure/roads" },
          { label: L("Security and Safety", "ደህንነት"), href: "/infrastructure/security" },
          { label: L("Photo Gallery", "የፎቶ ማዕከል"), href: "/infrastructure/gallery" },
        ],
      },
    ],
    featured: { title: L("Industrial Park Layout"), body: L("Explore zones, sheds and utilities on the site plan."), href: "/infrastructure/layout", image: "/images/aerial.jpg", brief: "Aerial / site plan" },
  },
  {
    id: "sectors",
    label: L("Sectors", "ዘርፎች"),
    href: "/sectors",
    groups: [
      {
        title: L("Industrial Sectors", "የኢንዱስትሪ ዘርፎች"),
        links: [
          { label: L("Agro-Processing and Food", "የግብርና ምርት ማቀነባበሪያ"), href: "/sectors/agro-processing" },
          { label: L("Light Manufacturing", "ቀላል ማኑፋክቸሪንግ"), href: "/sectors/light-manufacturing" },
          { label: L("Assembly and Engineering", "መገጣጠም እና ምህንድስና"), href: "/sectors/assembly-engineering" },
        ],
      },
      {
        title: L(" "),
        links: [
          { label: L("Construction and Building Materials", "የግንባታ ዕቃዎች"), href: "/sectors/construction-materials" },
          { label: L("Small and Medium Enterprises", "አነስተኛ እና መካከለኛ"), href: "/sectors/sme" },
          { label: L("Other Eligible Industries", "ሌሎች ኢንዱስትሪዎች"), href: "/sectors/other" },
        ],
      },
    ],
    featured: { title: L("Agro-Processing and Food Production"), body: L("A priority sector for the park."), href: "/sectors/agro-processing", image: "/images/sector-agro.jpg", brief: "Food processing line" },
  },
  {
    id: "services",
    label: L("Services", "አገልግሎቶች"),
    href: "/services",
    groups: [
      {
        title: L("Investor Services", "የባለሀብቶች አገልግሎት"),
        links: [
          { label: L("One-Stop Service", "የአንድ መስኮት አገልግሎት"), href: "/services" },
          { label: L("Business Registration Support", "የንግድ ምዝገባ ድጋፍ"), href: "/services/registration" },
          { label: L("Licensing and Permits", "ፈቃዶች"), href: "/services/licensing" },
          { label: L("Factory Allocation", "የሼድ ድልድል"), href: "/services/allocation" },
          { label: L("Investment Facilitation", "ኢንቨስትመንት ማመቻቸት"), href: "/services/facilitation" },
        ],
      },
      {
        title: L("Tenant Services", "የተከራዮች አገልግሎት"),
        links: [
          { label: L("Utility Connection Requests", "የአገልግሎት ግንኙነት"), href: "/services/utilities" },
          { label: L("Construction and Installation", "ግንባታ እና ተከላ"), href: "/services/construction" },
          { label: L("Tenant Aftercare", "ድህረ-እንክብካቤ"), href: "/services/aftercare" },
        ],
      },
      {
        title: L("Support", "ድጋፍ"),
        links: [
          { label: L("Submit a Service Request", "የአገልግሎት ጥያቄ"), href: "/services/request" },
          { label: L("Customer Support and Complaints", "ድጋፍ እና ቅሬታ"), href: "/helpdesk" },
        ],
      },
    ],
  },
  {
    id: "tenants",
    label: L("Tenants", "ተከራዮች"),
    href: "/tenants",
    groups: [
      {
        title: L("Directory", "ማውጫ"),
        links: [
          { label: L("Tenant Directory", "የተከራዮች ማውጫ"), href: "/tenants" },
          { label: L("Manufacturing Activities", "የማምረቻ ሥራዎች"), href: "/tenants/activities" },
          { label: L("Products and Services", "ምርቶች እና አገልግሎቶች"), href: "/marketplace" },
        ],
      },
      {
        title: L("For Tenants", "ለተከራዮች"),
        links: [
          { label: L("Tenant Registration", "የተከራይ ምዝገባ"), href: "/register?type=tenant" },
          { label: L("Tenant Guidelines", "የተከራዮች መመሪያ"), href: "/tenants/guidelines" },
          { label: L("Tenant Support Services", "የድጋፍ አገልግሎቶች"), href: "/services/aftercare" },
        ],
      },
    ],
  },
  {
    id: "marketplace",
    label: L("Marketplace", "ገበያ"),
    href: "/marketplace",
    groups: [
      {
        title: L("Products", "ምርቶች"),
        links: [
          { label: L("Products Directory", "የምርቶች ማውጫ"), href: "/marketplace" },
          { label: L("Local Products", "የአገር ውስጥ ምርቶች"), href: "/marketplace?market=local" },
          { label: L("Export Products", "የውጭ ገበያ ምርቶች"), href: "/marketplace?market=export" },
          { label: L("Manufacturers and Suppliers", "አምራቾች እና አቅራቢዎች"), href: "/tenants" },
        ],
      },
      {
        title: L("Business Linkages", "የንግድ ትስስር"),
        links: [
          { label: L("B2B Opportunities", "የንግድ-ለንግድ ዕድሎች"), href: "/marketplace/b2b" },
          { label: L("Buyer Registration", "የገዢ ምዝገባ"), href: "/register?type=buyer" },
          { label: L("Supplier Registration", "የአቅራቢ ምዝገባ"), href: "/register?type=supplier" },
          { label: L("Export and Market Linkages", "የኤክስፖርት ትስስር"), href: "/marketplace/export" },
        ],
      },
    ],
  },
  {
    id: "media",
    label: L("News & Media", "ዜና"),
    href: "/media",
    groups: [
      {
        title: L("News", "ዜና"),
        links: [
          { label: L("News and Updates", "ዜናዎች"), href: "/media/news" },
          { label: L("Official Announcements", "ይፋዊ ማስታወቂያዎች"), href: "/media/announcements" },
          { label: L("Press Releases", "ጋዜጣዊ መግለጫዎች"), href: "/media/press" },
          { label: L("Events and Activities", "ዝግጅቶች"), href: "/media/events" },
        ],
      },
      {
        title: L("Media", "ሚዲያ"),
        links: [
          { label: L("Photo Gallery", "ፎቶዎች"), href: "/media/photos" },
          { label: L("Video Gallery", "ቪዲዮዎች"), href: "/media/videos" },
        ],
      },
      {
        title: L("Resources", "ሰነዶች"),
        links: [
          { label: L("Publications and Reports", "ህትመቶች እና ሪፖርቶች"), href: "/media/publications" },
          { label: L("Downloads", "ሰነዶች"), href: "/media/downloads" },
          { label: L("Tenders and Procurement", "ጨረታዎች"), href: "/media/tenders" },
          { label: L("FAQ", "ተደጋጋሚ ጥያቄዎች"), href: "/media/faq" },
        ],
      },
    ],
  },
  {
    id: "contact",
    label: L("Contact", "ያግኙን"),
    href: "/contact",
    utility: true,
    groups: [
      {
        title: L("Contact", "ያግኙን"),
        links: [
          { label: L("Contact Information", "የመገኛ መረጃ"), href: "/contact" },
          { label: L("Department Contacts", "የዘርፍ መገኛዎች"), href: "/contact#departments" },
          { label: L("Feedback and Complaints", "አስተያየት እና ቅሬታ"), href: "/helpdesk" },
        ],
      },
    ],
  },
];
