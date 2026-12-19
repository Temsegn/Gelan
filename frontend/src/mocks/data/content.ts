/**
 * SAMPLE CONTENT for the UI demo. Company names are fictional placeholders,
 * not real tenants. Replace with CMS / API data.
 */
import type { DocumentFile, Faq, InfrastructureItem, NewsItem, Product, Tenant, Tender } from "@/types";

export const infrastructure: InfrastructureItem[] = [
  {
    slug: "power",
    name: { en: "Electricity and Power Supply", am: "የኤሌክትሪክ ኃይል አቅርቦት" },
    summary: { en: "Dedicated substation and medium-voltage distribution to each shed and plot." },
    specs: [
      { label: { en: "Substation" }, value: "Dedicated, on site", verified: false },
      { label: { en: "Distribution" }, value: "15 kV ring network", verified: false },
      { label: { en: "Per-shed allocation" }, value: "315 – 1,600 kVA", verified: false },
    ],
    image: { src: "/images/infra-power.jpg", alt: { en: "Electrical substation" }, brief: "Park substation / transformers" },
  },
  {
    slug: "water",
    name: { en: "Industrial Water Supply", am: "የኢንዱስትሪ ውሃ አቅርቦት" },
    summary: { en: "Treated water network with on-site storage serving process and domestic needs." },
    specs: [
      { label: { en: "Source" }, value: "Boreholes + reservoir", verified: false },
      { label: { en: "Storage" }, value: "5,000 m³ reservoir", verified: false },
    ],
    image: { src: "/images/infra-water.jpg", alt: { en: "Water reservoir" }, brief: "Water reservoir / pumping station" },
  },
  {
    slug: "roads",
    name: { en: "Roads and Transport Access", am: "መንገዶች እና የትራንስፖርት ተደራሽነት" },
    summary: { en: "Asphalt internal roads designed for heavy goods vehicles, connected to the national road network." },
    specs: [
      { label: { en: "Internal roads" }, value: "Asphalt, HGV-rated", verified: false },
      { label: { en: "Expressway access" }, value: "Addis–Adama", verified: false },
    ],
    image: { src: "/images/infra-roads.jpg", alt: { en: "Internal road" }, brief: "Internal road with trucks between sheds" },
  },
  {
    slug: "wastewater",
    name: { en: "Wastewater Treatment Facility", am: "የፍሳሽ ማጣሪያ ተቋም" },
    summary: { en: "Central effluent treatment plant meeting national environmental discharge standards." },
    specs: [{ label: { en: "Type" }, value: "Central ETP", verified: false }],
    image: { src: "/images/infra-wastewater.jpg", alt: { en: "Treatment plant" }, brief: "Effluent treatment plant" },
  },
  {
    slug: "telecom",
    name: { en: "Telecommunications and Internet", am: "ቴሌኮሙኒኬሽን እና ኢንተርኔት" },
    summary: { en: "Fibre connectivity available to resident company facilities." },
    specs: [{ label: { en: "Backbone" }, value: "Fibre optic", verified: false }],
    image: { src: "/images/infra-telecom.jpg", alt: { en: "Telecom" }, brief: "Fibre / telecom installation" },
  },
  {
    slug: "buildings",
    name: { en: "Industrial Buildings and Factory Sheds", am: "የኢንዱስትሪ ሕንፃዎች እና የፋብሪካ ሼዶች" },
    summary: { en: "Pre-built steel-frame sheds in standard and large formats, ready for fit-out." },
    specs: [
      { label: { en: "Formats" }, value: "1,100 / 2,750 / 5,500 m²", verified: false },
      { label: { en: "Clear height" }, value: "9 – 12 m", verified: false },
    ],
    image: { src: "/images/infra-sheds-gg.jpg", alt: { en: "Factory sheds" }, brief: "Row of factory sheds, exterior" },
  },
  {
    slug: "security",
    name: { en: "Security and Safety", am: "ደህንነት እና ጥበቃ" },
    summary: { en: "Perimeter fencing, controlled gates, CCTV and fire-fighting infrastructure." },
    specs: [{ label: { en: "Access control" }, value: "Controlled gates, 24/7", verified: false }],
    image: { src: "/images/infra-security-gg.jpg", alt: { en: "Park gate" }, brief: "Main gate / security post" },
  },
  {
    slug: "common-facilities",
    name: { en: "Common Facilities", am: "የጋራ ተቋማት" },
    summary: { en: "Administration building, Business Services Centre, clinic and amenities." },
    specs: [{ label: { en: "Business Services Centre" }, value: "On site", verified: false }],
    image: { src: "/images/infra-common.jpg", alt: { en: "Administration building" }, brief: "Administration / Business Services Centre building" },
  },
];

export const tenants: Tenant[] = [
  { id: "t-1", slug: "abay-foods", name: "Abay Foods PLC", sector: "agro-processing", country: "Ethiopia", description: { en: "Flour milling and pasta production for the domestic market." }, shedCode: "A-01", since: 2022, approved: true, employeesBand: "100–250" },
  { id: "t-2", slug: "entoto-textiles", name: "Entoto Textiles", sector: "light-manufacturing", country: "Ethiopia", description: { en: "Woven fabrics and workwear manufacturing." }, shedCode: "A-03", since: 2022, approved: true, employeesBand: "250–500" },
  { id: "t-3", slug: "rift-engineering", name: "Rift Valley Engineering", sector: "assembly-engineering", country: "Ethiopia", description: { en: "Assembly of agricultural pumps and irrigation equipment." }, shedCode: "A-06", since: 2023, approved: true, employeesBand: "50–100" },
  { id: "t-4", slug: "sheger-packaging", name: "Sheger Packaging", sector: "light-manufacturing", country: "Ethiopia", description: { en: "Corrugated cartons and flexible packaging." }, shedCode: "A-07", since: 2023, approved: true, employeesBand: "50–100" },
  { id: "t-5", slug: "awash-dairy", name: "Awash Dairy Products", sector: "agro-processing", country: "Ethiopia", description: { en: "Pasteurised milk, yoghurt and butter." }, shedCode: "A-09", since: 2023, approved: true, employeesBand: "100–250" },
  { id: "t-6", slug: "blue-nile-leather", name: "Blue Nile Leather Works", sector: "light-manufacturing", country: "Ethiopia", description: { en: "Leather bags, belts and small leather goods for export." }, shedCode: "A-13", since: 2024, approved: true, employeesBand: "100–250" },
  { id: "t-7", slug: "horn-precast", name: "Horn Precast", sector: "construction-materials", country: "Ethiopia", description: { en: "Pre-cast concrete elements and paving." }, shedCode: "A-15", since: 2024, approved: true, employeesBand: "50–100" },
  { id: "t-8", slug: "zagwe-plastics", name: "Zagwe Plastics", sector: "light-manufacturing", country: "Ethiopia", description: { en: "Injection-moulded household and packaging products." }, shedCode: "A-19", since: 2024, approved: true, employeesBand: "50–100" },
];

export const products: Product[] = [
  { id: "p-1", slug: "durum-pasta", name: { en: "Durum Wheat Pasta", am: "የዱረም ስንዴ ፓስታ" }, tenantId: "t-1", category: "Food & Beverage", market: "both", description: { en: "Spaghetti, macaroni and short-cut pasta in retail and bulk packs." }, specs: [{ label: "Packs", value: "500 g, 5 kg, 25 kg" }], moq: "1 pallet", image: { src: "/images/product-pasta.jpg", alt: { en: "Pasta" }, brief: "Packaged pasta product shot" } },
  { id: "p-2", slug: "workwear-fabric", name: { en: "Workwear Twill Fabric" }, tenantId: "t-2", category: "Textiles", market: "export", description: { en: "Durable cotton-polyester twill for industrial uniforms." }, specs: [{ label: "Weight", value: "240 gsm" }], moq: "2,000 m", image: { src: "/images/product-fabric.jpg", alt: { en: "Fabric rolls" }, brief: "Fabric rolls" } },
  { id: "p-3", slug: "irrigation-pump", name: { en: "Surface Irrigation Pump" }, tenantId: "t-3", category: "Machinery", market: "local", description: { en: "Diesel and electric surface pumps for smallholder irrigation." }, specs: [{ label: "Flow", value: "Up to 30 m³/h" }], image: { src: "/images/product-pump.jpg", alt: { en: "Pump" }, brief: "Irrigation pump product shot" } },
  { id: "p-4", slug: "corrugated-cartons", name: { en: "Corrugated Cartons" }, tenantId: "t-4", category: "Packaging", market: "local", description: { en: "Custom-printed 3- and 5-ply cartons." }, specs: [{ label: "Ply", value: "3 / 5" }], moq: "5,000 units", image: { src: "/images/product-cartons.jpg", alt: { en: "Cartons" }, brief: "Stacked cartons" } },
  { id: "p-5", slug: "uht-milk", name: { en: "UHT Milk", am: "ዩኤችቲ ወተት" }, tenantId: "t-5", category: "Food & Beverage", market: "local", description: { en: "Long-life milk in 500 ml and 1 L cartons." }, specs: [{ label: "Shelf life", value: "6 months" }], image: { src: "/images/product-milk.jpg", alt: { en: "Milk" }, brief: "Milk cartons product shot" } },
  { id: "p-6", slug: "leather-briefcase", name: { en: "Leather Briefcase" }, tenantId: "t-6", category: "Leather Goods", market: "export", description: { en: "Full-grain Ethiopian highland sheepskin and cowhide briefcases." }, specs: [{ label: "Material", value: "Full-grain leather" }], moq: "200 units", image: { src: "/images/product-leather.jpg", alt: { en: "Briefcase" }, brief: "Leather briefcase product shot" } },
  { id: "p-7", slug: "paving-blocks", name: { en: "Interlocking Paving Blocks" }, tenantId: "t-7", category: "Building Materials", market: "local", description: { en: "Vibro-pressed paving blocks in standard profiles." }, specs: [{ label: "Strength", value: "C40" }], image: { src: "/images/news-phase2-gg.jpg", alt: { en: "Paving" }, brief: "Paving blocks" } },
];

export const news: NewsItem[] = [
  { id: "n-1", slug: "phase-two-design-review", kind: "news", category: "Development", date: "2026-12-08", title: { en: "Design review begins for Phase II expansion", am: "ለምዕራፍ 2 ማስፋፊያ የዲዛይን ግምገማ ተጀመረ" }, excerpt: { en: "Park administration has started the technical design review for the next development phase, covering additional sheds and serviced land.", am: "የፓርኩ አስተዳደር ለቀጣዩ የልማት ምዕራፍ የቴክኒክ ዲዛይን ግምገማ ጀምሯል።" }, body: { en: "Park administration has started the technical design review for the next development phase, covering additional sheds and serviced land. For further information, contact the Communications and Media office of the park." }, image: { src: "/images/news-phase2-gg.jpg", alt: { en: "Site plan review" }, brief: "Engineers reviewing site plans on site" } },
  { id: "n-2", slug: "investor-delegation-visit", kind: "news", category: "Investment", date: "2026-11-27", title: { en: "Investor delegation tours available factory sheds" }, excerpt: { en: "A delegation of manufacturers visited the park to assess available sheds and utilities." }, body: { en: "A delegation of manufacturers visited the park to assess available sheds and utilities. For further information, contact the Communications and Media office of the park." } },
  { id: "n-3", slug: "tenant-export-milestone", kind: "news", category: "Resident companies", date: "2026-11-14", title: { en: "Resident leather manufacturer completes first export shipment" }, excerpt: { en: "Blue Nile Leather Works has shipped its first consignment of leather bags and small leather goods to buyers abroad, produced entirely in the park." }, body: { en: "Blue Nile Leather Works has shipped its first consignment of leather bags and small leather goods to buyers abroad, produced entirely in the park. For further information, contact the Communications and Media office of the park." } },
  { id: "n-4", slug: "digital-services-launch", kind: "press", category: "Press", date: "2026-11-02", title: { en: "Park launches digital services for investors and resident companies" }, excerpt: { en: "Investors and resident companies can now submit applications and service requests online." }, body: { en: "Investors and resident companies can now submit applications and service requests online. For further information, contact the Communications and Media office of the park." } },
  { id: "a-1", slug: "scheduled-power-maintenance", kind: "announcement", category: "Utilities", date: "2026-12-12", title: { en: "Scheduled power maintenance — North Zone, 20 December", am: "የታቀደ የኃይል ጥገና — ሰሜን ዞን፣ ታኅሣሥ 11" }, excerpt: { en: "Supply interruption 08:00–12:00. Resident companies are advised to plan accordingly." }, body: { en: "Supply interruption 08:00–12:00. Resident companies are advised to plan accordingly. Resident companies and investors may contact the park administration for any clarification." } },
  { id: "a-2", slug: "tenant-meeting-q1", kind: "announcement", category: "Resident companies", date: "2026-12-05", title: { en: "Quarterly resident company coordination meeting" }, excerpt: { en: "All resident company representatives are invited to the quarterly coordination meeting." }, body: { en: "All resident company representatives are invited to the quarterly coordination meeting. Resident companies and investors may contact the park administration for any clarification." } },
  { id: "a-3", slug: "shed-allocation-round", kind: "announcement", category: "Investment", date: "2026-11-30", title: { en: "Call for applications: factory shed allocation" }, excerpt: { en: "Applications are open for available Phase I sheds." }, body: { en: "Applications are open for available Phase I sheds. Resident companies and investors may contact the park administration for any clarification." } },
  { id: "e-1", slug: "investment-forum-2027", kind: "event", category: "Events", date: "2026-12-01", eventDate: "2027-02-18", location: "Addis Ababa", title: { en: "Industrial Investment Forum 2027" }, excerpt: { en: "A forum for investors and manufacturers on opportunities in the park." }, body: { en: "A forum for investors and manufacturers on opportunities in the park. Registration details are published on this website and through the Investment office." } },
];

export const tenders: Tender[] = [
  { id: "td-1", ref: "GGIP/T/2026/014", title: { en: "Supply and installation of CCTV system — Phase I" }, category: "Goods & Works", published: "2026-12-02", deadline: "2027-01-06", status: "open" },
  { id: "td-2", ref: "GGIP/T/2026/013", title: { en: "Landscaping and green-area maintenance services" }, category: "Services", published: "2026-11-20", deadline: "2026-12-22", status: "open" },
  { id: "td-3", ref: "GGIP/T/2026/011", title: { en: "Consultancy for Phase II design supervision" }, category: "Consultancy", published: "2026-10-15", deadline: "2026-11-15", status: "closed" },
];

export const documents: DocumentFile[] = [
  { id: "d-1", title: { en: "Investment Guide 2026" }, category: "Investment", fileType: "PDF", sizeKb: 4200, published: "2026-09-01" },
  { id: "d-2", title: { en: "Shed Application Form" }, category: "Forms", fileType: "DOCX", sizeKb: 180, published: "2026-09-01" },
  { id: "d-3", title: { en: "Park Operating Guidelines" }, category: "Resident companies", fileType: "PDF", sizeKb: 1250, published: "2026-08-15" },
  { id: "d-4", title: { en: "Environmental Requirements for Resident Companies" }, category: "Regulations", fileType: "PDF", sizeKb: 960, published: "2026-07-10" },
];

export const faqs: Faq[] = [
  { id: "f-1", topic: "investment", q: { en: "Who can invest in the park?" }, a: { en: "Domestic and foreign investors in eligible manufacturing sectors may apply, subject to the park's eligibility criteria and applicable national investment law." } },
  { id: "f-2", topic: "investment", q: { en: "How do I apply for a factory shed?" }, a: { en: "Submit an investment inquiry online, register in the Investor Portal, then complete the application with the required documents. You can track progress using your reference number." } },
  { id: "f-3", topic: "investment", q: { en: "Which incentives are available?" }, a: { en: "Incentives are determined by national investment regulations. The investment office will confirm applicable incentives for your project." } },
  { id: "f-4", topic: "tenants", q: { en: "How do resident companies request maintenance or utility services?" }, a: { en: "Through the Company Portal. Each request receives a reference number and can be tracked until completion." } },
];
