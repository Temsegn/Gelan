import type { Sector } from "@/types";

export const sectors: Sector[] = [
  {
    slug: "agro-processing",
    name: { en: "Agro-Processing and Food Production", am: "የግብርና ምርት ማቀነባበሪያ እና ምግብ ምርት" },
    summary: {
      en: "Processing of cereals, oilseeds, dairy, fruit and vegetables into value-added food products.",
      am: "እህል፣ የቅባት እህሎች፣ የወተት ተዋጽኦ፣ ፍራፍሬ እና አትክልትን ወደ እሴት የተጨመረባቸው ምርቶች መቀየር።",
    },
    overview: {
      en: "The park's location near major agricultural regions and the Addis Ababa market makes it suited to food and beverage processing, packaging and cold-chain activities.",
    },
    activities: [
      { en: "Flour milling and pasta production" },
      { en: "Edible oil refining" },
      { en: "Dairy processing and packaging" },
      { en: "Fruit and vegetable processing" },
      { en: "Animal feed production" },
    ],
    requirements: [
      { en: "Food-grade factory finishes and drainage" },
      { en: "Reliable industrial water supply" },
      { en: "Compliance with national food safety standards" },
    ],
    image: { src: "/images/sector-agro.jpg", alt: { en: "Food processing line" }, brief: "Food processing line, workers in hygiene gear" },
    priority: true,
  },
  {
    slug: "light-manufacturing",
    name: { en: "Light Manufacturing", am: "ቀላል ማኑፋክቸሪንግ" },
    summary: {
      en: "Garments, textiles, leather goods, packaging, plastics and consumer products.",
      am: "አልባሳት፣ ጨርቃጨርቅ፣ የቆዳ ውጤቶች፣ ማሸጊያ፣ ፕላስቲክ እና የፍጆታ ምርቶች።",
    },
    overview: { en: "Standard factory sheds are designed for labour-intensive light manufacturing with flexible floor layouts." },
    activities: [
      { en: "Garment and apparel manufacturing" },
      { en: "Leather goods and footwear" },
      { en: "Packaging and printing" },
      { en: "Plastic products" },
    ],
    requirements: [{ en: "Standard factory shed" }, { en: "Workforce access and amenities" }],
    image: { src: "/images/sector-light-gg.jpg", alt: { en: "Garment production floor" }, brief: "Garment / light manufacturing floor" },
    priority: true,
  },
  {
    slug: "assembly-engineering",
    name: { en: "Assembly and Engineering", am: "የመገጣጠም እና የምህንድስና ሥራዎች" },
    summary: {
      en: "Assembly of machinery, electrical equipment, vehicles parts and metal fabrication.",
      am: "የማሽነሪ፣ የኤሌክትሪክ ዕቃዎች እና የተሽከርካሪ ክፍሎች መገጣጠም እና የብረታ ብረት ሥራ።",
    },
    overview: { en: "Higher-capacity sheds with increased power allocation and crane-ready structures support assembly and engineering operations." },
    activities: [
      { en: "Electrical and electronic assembly" },
      { en: "Agricultural machinery assembly" },
      { en: "Metal fabrication" },
    ],
    requirements: [{ en: "Higher power allocation" }, { en: "Crane-ready structure" }],
    image: { src: "/images/sector-assembly-gg.jpg", alt: { en: "Drilling machine in an engineering workshop" }, brief: "Engineering workshop" },
    priority: true,
  },
  {
    slug: "construction-materials",
    name: { en: "Construction and Building Materials", am: "የግንባታ ዕቃዎች" },
    summary: {
      en: "Production of building inputs such as pre-cast elements, tiles, fixtures and finishing materials.",
      am: "እንደ ቅድመ-ተሠሪ ክፍሎች፣ ሴራሚክ እና የማጠናቀቂያ ዕቃዎች ያሉ የግንባታ ግብዓቶች ምርት።",
    },
    overview: { en: "Land plots allow for larger-footprint production of construction inputs serving national demand." },
    activities: [{ en: "Pre-cast concrete elements" }, { en: "Tiles and sanitary ware" }, { en: "Paints and finishing materials" }],
    requirements: [{ en: "Serviced land plot" }, { en: "Heavy-vehicle access" }],
    image: { src: "/images/sector-construction.jpg", alt: { en: "Building materials plant" }, brief: "Building materials production / pre-cast yard" },
    priority: false,
  },
  {
    slug: "sme",
    name: { en: "Small and Medium Enterprises", am: "አነስተኛ እና መካከለኛ ኢንተርፕራይዞች" },
    summary: {
      en: "Smaller production units for local manufacturers and suppliers to larger resident companies.",
      am: "ለአገር ውስጥ አምራቾች እና ለትላልቅ የፓርኩ ኩባንያዎች አቅራቢዎች አነስተኛ የማምረቻ ክፍሎች።",
    },
    overview: { en: "Smaller shed units and shared facilities help local enterprises link to the park's supply chains." },
    activities: [{ en: "Component supply to anchor companies" }, { en: "Small-batch food production" }, { en: "Workshops and services" }],
    requirements: [{ en: "Small shed units" }, { en: "Business registration" }],
    image: { src: "/images/sector-sme-gg.jpg", alt: { en: "Multi-storey factory blocks for small and medium enterprises" }, brief: "Multi-storey factory blocks" },
    priority: false,
  },
  {
    slug: "other",
    name: { en: "Other Eligible Industries", am: "ሌሎች ብቁ ኢንዱስትሪዎች" },
    summary: {
      en: "Other manufacturing activities that meet the park's eligibility and environmental requirements.",
      am: "የፓርኩን የብቁነት እና የአካባቢ መስፈርቶች የሚያሟሉ ሌሎች የማምረቻ ሥራዎች።",
    },
    overview: { en: "Proposals in other industries are assessed against the park's eligibility criteria and environmental standards." },
    activities: [{ en: "Pharmaceutical packaging" }, { en: "Logistics-linked light processing" }],
    requirements: [{ en: "Environmental impact assessment" }],
    image: { src: "/images/sector-other-gg.jpg", alt: { en: "Printing press hall" }, brief: "Printing press hall" },
    priority: false,
  },
];

export const getSector = (slug: string) => sectors.find((s) => s.slug === slug);
