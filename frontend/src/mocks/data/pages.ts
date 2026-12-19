/**
 * CMS-managed content pages (sample copy). Claims are kept general and must be verified
 * by park administration before publication. Each page is a list of typed blocks.
 */

export type Block =
  | { type: "text"; heading?: string; body: string[] }
  | { type: "numbered"; heading?: string; items: [string, string][] }
  | { type: "steps"; heading?: string; items: [string, string][] }
  | { type: "facts"; heading?: string; items: [string, string][]; sample?: boolean }
  | { type: "links"; heading?: string; items: [string, string, string?][] }
  | { type: "timeline"; heading?: string; items: [string, string, string][] }
  | { type: "docs"; heading?: string; category?: string }
  | { type: "faq"; heading?: string; topic?: string }
  | { type: "gallery"; heading?: string; items: [caption: string, src: string][] }
  | { type: "org"; heading?: string }
  | { type: "videos"; heading?: string }
  | { type: "notice"; body: string };

export interface ContentPage {
  eyebrow: string;
  title: string;
  lead: string;
  image?: { src: string; brief: string };
  blocks: Block[];
  cta?: "invest" | "tenant" | "contact" | "market" | "helpdesk";
}

export const pages: Record<string, ContentPage> = {
  /* ---------- ABOUT ---------- */
  about: {
    eyebrow: "About the park",
    title: "An industrial park built for manufacturing in Ethiopia",
    lead: "Gelan Gura Industrial Park provides serviced land, ready-built factory sheds and shared infrastructure for manufacturers, with a single point of contact for investors and resident companies.",
    image: { src: "/images/aerial-gg.jpg", brief: "Addis Ababa" },
    blocks: [
      { type: "text", heading: "Park overview", body: ["The park is located at Gelan on the Addis Ababa–Adama industrial corridor in Oromia. It is planned and managed to host manufacturing enterprises in priority sectors, from agro-processing to light manufacturing and assembly.", "Infrastructure in the park includes factory sheds, power distribution, industrial water, internal roads, wastewater treatment and telecommunications, together with administration and business service facilities."] },
      { type: "links", heading: "Learn more", items: [["Background and establishment", "/about/background", "How and why the park was established"], ["Vision, mission and values", "/about/vision-mission"], ["Strategic objectives", "/about/objectives"], ["Management and organisational structure", "/about/management"], ["Development phases", "/about/development-phases"], ["Location and accessibility", "/about/location"], ["Policies and regulations", "/about/policies"]] },
    ],
    cta: "invest",
  },
  "about/background": {
    eyebrow: "About the park",
    title: "Background and establishment",
    lead: "The park was established to expand manufacturing capacity, create employment and attract domestic and foreign investment to the Addis Ababa–Adama corridor.",
    blocks: [
      { type: "text", body: ["This page will present the verified history of the park's establishment, including the legal basis, the institutions involved and the key milestones of construction and operation.", "Content is pending confirmation by the park administration."] },
    ],
  },
  "about/vision-mission": {
    eyebrow: "About the park",
    title: "Vision, mission and core values",
    lead: "The principles that guide how the park serves investors, resident companies, employees and the community.",
    blocks: [
      { type: "text", heading: "Vision", body: ["To be a leading, well-managed industrial park that drives competitive manufacturing, employment and exports in Ethiopia. (Draft — for management approval.)"] },
      { type: "text", heading: "Mission", body: ["To provide quality industrial infrastructure, efficient services and a supportive business environment that enables investors and manufacturers to establish and grow productive enterprises. (Draft — for management approval.)"] },
      { type: "numbered", heading: "Core values", items: [["Integrity", "Transparent, accountable and fair dealing with all stakeholders."], ["Service excellence", "Timely, reliable and professional service to investors and resident companies."], ["Sustainability", "Responsible use of resources and protection of the environment."], ["Partnership", "Collaboration with government, investors, communities and partners."], ["Innovation", "Continuous improvement, including digital services."]] },
    ],
  },
  "about/objectives": {
    eyebrow: "About the park",
    title: "Strategic objectives",
    lead: "What the park aims to achieve over the current planning period.",
    blocks: [
      { type: "numbered", items: [["Attract quality investment", "Promote the park to domestic and international investors in priority sectors."], ["Increase occupancy", "Allocate available sheds and serviced land efficiently and transparently."], ["Deliver reliable infrastructure", "Maintain power, water, wastewater, roads and telecom to agreed service levels."], ["Support resident companies to grow", "Provide aftercare, facilitation and business linkages."], ["Create employment and skills", "Support job creation and workforce development with resident companies."], ["Digitise services", "Move core investor, resident company and administrative services online."]] },
    ],
  },
  "about/management": {
    eyebrow: "About the park",
    title: "Management and organisational structure",
    lead: "The park is led by a General Manager supported by departments responsible for investment, resident company services, infrastructure and support functions.",
    blocks: [{ type: "org" }],
  },
  "about/development-phases": {
    eyebrow: "About the park",
    title: "Development phases",
    lead: "The park is developed in phases, each adding sheds, serviced land and supporting infrastructure.",
    blocks: [
      { type: "timeline", items: [["Phase I", "Initial development", "Factory sheds, power distribution, water supply, internal roads, wastewater treatment and administration facilities. Operational."], ["Phase II", "Expansion", "Additional sheds and serviced land plots. Technical design review under way."], ["Future", "Long-term plan", "Further expansion subject to demand, approvals and financing."]] },
    ],
    cta: "invest",
  },
  "about/policies": {
    eyebrow: "About the park",
    title: "Institutional policies and regulations",
    lead: "Rules and policies that apply to investors, resident companies and visitors in the park.",
    blocks: [{ type: "docs", category: "Regulations" }, { type: "links", heading: "Related", items: [["Park operating guidelines", "/tenants/guidelines"], ["Privacy notice", "/privacy"], ["Investor eligibility", "/investment/eligibility"]] }],
  },

  /* ---------- INVESTMENT ---------- */
  "investment/priority-sectors": {
    eyebrow: "Invest",
    title: "Priority investment sectors",
    lead: "The park prioritises manufacturing activities that make use of its infrastructure and contribute to employment, value addition and exports.",
    blocks: [{ type: "links", items: [["Agro-processing and food production", "/sectors/agro-processing", "Priority"], ["Light manufacturing", "/sectors/light-manufacturing", "Priority"], ["Assembly and engineering", "/sectors/assembly-engineering", "Priority"], ["Construction and building materials", "/sectors/construction-materials"], ["Small and medium enterprises", "/sectors/sme"], ["Other eligible industries", "/sectors/other"]] }],
    cta: "invest",
  },
  "investment/incentives": {
    eyebrow: "Invest",
    title: "Investment incentives",
    lead: "Incentives for investors in the park are determined by Ethiopia's investment laws and regulations, and by the park's own allocation terms.",
    blocks: [
      { type: "text", body: ["Applicable incentives may include fiscal and non-fiscal measures provided under national investment regulations for eligible manufacturing investments. The investment office will confirm the incentives that apply to your project, sector and location."] },
      { type: "numbered", heading: "Areas the investment office can advise on", items: [["Fiscal incentives", "As provided under applicable national regulations for eligible activities."], ["Customs facilitation", "Support with import procedures for capital goods and inputs."], ["Ready infrastructure", "Reduced time to production through pre-built sheds and connected utilities."], ["Business Services Centre", "Registration, licensing and permits supported in one place."]] },
    ],
    cta: "invest",
  },
  "investment/opportunities": {
    eyebrow: "Invest",
    title: "Investment opportunities",
    lead: "Current opportunities to establish manufacturing operations in the park.",
    blocks: [{ type: "links", items: [["Available factory sheds", "/investment/sheds", "Phase I sheds by size, power and zone"], ["Serviced land and facilities", "/investment/land", "Plots for purpose-built facilities"], ["Priority sectors", "/investment/priority-sectors"], ["B2B supply opportunities", "/marketplace/b2b", "Supply anchor companies in the park"]] }],
    cta: "invest",
  },
  "investment/land": {
    eyebrow: "Invest",
    title: "Available land and facilities",
    lead: "Serviced land plots allow investors to construct purpose-built facilities, connected to park infrastructure.",
    blocks: [
      { type: "facts", heading: "Serviced plots", items: [["Plot sizes", "1 – 5 ha"], ["Utilities", "Power, water, wastewater at boundary"], ["Access", "Internal road network, HGV-rated"], ["Availability", "On application"]] },
      { type: "text", heading: "Common facilities", body: ["Resident companies have access to common facilities including the administration building, Business Services Centre, security and shared amenities."] },
    ],
    cta: "invest",
  },
  "investment/procedures": {
    eyebrow: "Invest",
    title: "Investment procedures",
    lead: "From first inquiry to production — the steps to establish your operation in the park.",
    blocks: [
      { type: "steps", items: [["Inquiry", "Submit an investment inquiry online. You receive a reference number and a response within three working days."], ["Registration", "Create an Investor Portal account to submit a formal application and track it."], ["Application", "Complete the application with business plan, company documents and facility requirements."], ["Screening and evaluation", "The investment office screens eligibility and evaluates the project. Additional documents may be requested."], ["Approval and allocation", "Approved projects are allocated a shed or plot and sign the lease agreement."], ["Licensing and set-up", "Coordinated support for business registration, licences, permits and utility connections."], ["Production and aftercare", "Resident Company Services supports your operations through the Company Portal."]] },
      { type: "links", heading: "Start now", items: [["Submit an inquiry", "/investment/inquiry"], ["Register as an investor", "/register?type=investor"], ["Track an application", "/track"]] },
    ],
    cta: "invest",
  },
  "investment/eligibility": {
    eyebrow: "Invest",
    title: "Investor eligibility and requirements",
    lead: "Who can invest in the park and what you will need to provide.",
    blocks: [
      { type: "numbered", heading: "Eligibility", items: [["Eligible activity", "Manufacturing or related activity in a priority or otherwise eligible sector."], ["Legal registration", "A registered company, or commitment to register in Ethiopia."], ["Environmental compliance", "Ability to meet the park's environmental and safety standards."], ["Financial capacity", "Evidence of capacity to finance the investment."]] },
      { type: "numbered", heading: "Documents usually required", items: [["Business plan", "Including products, markets, employment and investment schedule."], ["Company documents", "Certificate of incorporation, memorandum and articles."], ["Identity", "Passport or ID of directors and shareholders."], ["Financial statements", "Audited statements or bank reference."], ["Environmental pre-assessment", "Description of effluents, emissions and hazardous materials."]] },
    ],
    cta: "invest",
  },
  "investment/faq": { eyebrow: "Invest", title: "Investor frequently asked questions", lead: "Answers to common questions about investing in the park.", blocks: [{ type: "faq", topic: "investment" }], cta: "invest" },

  /* ---------- INFRASTRUCTURE ---------- */
  "infrastructure/development-plan": {
    eyebrow: "Infrastructure",
    title: "Infrastructure development plan",
    lead: "Planned upgrades and expansion of park infrastructure.",
    blocks: [{ type: "timeline", items: [["2026", "CCTV and perimeter security upgrade", "Tender issued for Phase I CCTV system."], ["2027", "Phase II design and approvals", "Additional sheds, roads and utility extensions."], ["2027–28", "Utility capacity expansion", "Power and water capacity aligned to Phase II demand."]] }],
  },
  "infrastructure/gallery": {
    eyebrow: "Infrastructure",
    title: "Infrastructure photo gallery",
    lead: "Photographs of the park's facilities and utilities.",
    blocks: [{ type: "gallery", items: [["Aerial view of the park and its internal roads", "/images/aerial-gg.jpg"], ["Engineering sheds from above", "/images/infra-sheds-gg.jpg"], ["Main gate and factory sheds", "/images/infra-security-gg.jpg"], ["Multi-storey factory blocks with loading doors", "/images/shed-loading-gg.jpg"], ["Shed interior: woodworking line", "/images/shed-interior-gg.jpg"], ["Shed interior: machining", "/images/sector-assembly-gg.jpg"]] }],
  },

  /* ---------- SERVICES ---------- */
  "services/registration": { eyebrow: "Services", title: "Business registration support", lead: "Guidance and facilitation to register your company and obtain the documents needed to operate in the park.", blocks: [{ type: "steps", items: [["Prepare documents", "Company documents, IDs and investment details."], ["Submit through the Business Services Centre", "The park coordinates with the relevant registration authorities."], ["Receive registration", "Track progress through your portal."]] }], cta: "tenant" },
  "services/licensing": { eyebrow: "Services", title: "Licensing and permits", lead: "Support obtaining investment, trade, construction, environmental and work permits.", blocks: [{ type: "numbered", items: [["Investment and trade licences", "Coordination with the licensing authorities."], ["Construction permits", "For fit-out, mezzanines and extensions."], ["Environmental clearance", "Guidance on assessments and approvals."], ["Work permits", "For expatriate staff."]] }], cta: "tenant" },
  "services/allocation": { eyebrow: "Services", title: "Factory allocation services", lead: "Transparent allocation of sheds and land to approved investors.", blocks: [{ type: "text", body: ["Approved applications are matched to available facilities based on size, power and sector requirements. Allocation is confirmed through a lease agreement."] }, { type: "links", items: [["View available sheds", "/investment/sheds"], ["Park layout", "/infrastructure/layout"]] }], cta: "invest" },
  "services/utilities": { eyebrow: "Services", title: "Utility connection requests", lead: "Request new connections, capacity changes or meter services for power, water and telecom.", blocks: [{ type: "steps", items: [["Submit a request", "Through the Company Portal with your requirement."], ["Technical review", "The utilities team assesses capacity and cost."], ["Connection", "Work is scheduled and you are notified on completion."]] }], cta: "tenant" },
  "services/construction": { eyebrow: "Services", title: "Construction and installation support", lead: "Coordination of fit-out, machinery installation and construction works in the park.", blocks: [{ type: "numbered", items: [["Design review", "Review of fit-out and installation drawings."], ["Site access", "Contractor access and safety induction."], ["Inspection", "Inspection before commissioning."]] }], cta: "tenant" },
  "services/facilitation": { eyebrow: "Services", title: "Investment facilitation", lead: "Support for investors from first contact to production.", blocks: [{ type: "numbered", items: [["Site visits", "Guided visits for investors and delegations."], ["Information", "Sector, infrastructure and procedural information."], ["Coordination", "Liaison with government agencies."]] }], cta: "invest" },
  "services/aftercare": { eyebrow: "Services", title: "Business aftercare services", lead: "Ongoing support to help resident companies operate and expand.", blocks: [{ type: "numbered", items: [["Account management", "A Resident Company Services officer for each company."], ["Problem resolution", "Tracked requests and complaints with service levels."], ["Business linkages", "Connections with suppliers and buyers through the B2B marketplace."], ["Expansion support", "Additional space and utility capacity when available."]] }], cta: "tenant" },
  "services/request": { eyebrow: "Services", title: "Submit a service request", lead: "Registered resident companies and investors submit and track requests online.", blocks: [{ type: "links", items: [["Company Portal — new request", "/portal/tenant/requests/new", "Utility, maintenance, facilitation, complaints"], ["Investor Portal — new request", "/portal/investor/requests/new"], ["Not registered? Contact the helpdesk", "/helpdesk"]] }], cta: "helpdesk" },

  /* ---------- TENANTS ---------- */
  "tenants/activities": { eyebrow: "Resident companies", title: "Manufacturing activities", lead: "The types of production taking place in the park today.", blocks: [{ type: "numbered", items: [["Food processing", "Flour milling, pasta and dairy products."], ["Textiles and apparel", "Woven fabrics and workwear."], ["Leather goods", "Bags, belts and small leather goods for export."], ["Packaging", "Corrugated cartons and plastic products."], ["Engineering", "Assembly of pumps and irrigation equipment."], ["Building materials", "Pre-cast concrete products."]] }, { type: "links", items: [["Company directory", "/tenants"], ["Products directory", "/marketplace"]] }] },
  "tenants/guidelines": { eyebrow: "Resident companies", title: "Park operating guidelines", lead: "Rules and procedures for operating in the park.", blocks: [{ type: "numbered", items: [["Safety", "Comply with fire, electrical and occupational safety requirements."], ["Environment", "Pre-treat effluent as required; segregate waste."], ["Access and security", "Use issued access cards; register visitors and contractors."], ["Alterations", "Obtain approval before structural changes."], ["Utilities", "Report faults through the Company Portal."]] }, { type: "docs", category: "Resident companies" }], cta: "tenant" },

  /* ---------- MARKETPLACE ---------- */
  "marketplace/b2b": { eyebrow: "Marketplace", title: "Business-to-business opportunities", lead: "Supply and partnership opportunities with manufacturers in the park.", blocks: [{ type: "numbered", items: [["Packaging supply", "Printed cartons and flexible packaging for food producers."], ["Raw materials", "Wheat, milk, hides and cotton for processing companies."], ["Maintenance services", "Electrical, mechanical and building maintenance contractors."], ["Logistics", "Transport and freight forwarding to Djibouti corridor."]] }, { type: "links", items: [["Register as a supplier", "/register?type=supplier"], ["Register as a buyer", "/register?type=buyer"]] }], cta: "market" },
  "marketplace/export": { eyebrow: "Marketplace", title: "Export and market linkages", lead: "Connecting park manufacturers with export buyers and markets.", blocks: [{ type: "text", body: ["The park works with resident companies to identify export opportunities and connect them with buyers, trade promotion bodies and logistics providers."] }, { type: "links", items: [["Export products", "/marketplace?market=export"]] }], cta: "market" },

  /* ---------- MEDIA (non-list sections) ---------- */
  "media/photos": { eyebrow: "News & media", title: "Photo gallery", lead: "Photographs of the park, events and resident companies.", blocks: [{ type: "gallery", items: [["The park from above", "/images/aerial-gg.jpg"], ["Inauguration of Gelan Gura Industrial Park", "/images/park-inauguration.jpg"], ["Officials touring the estate", "/images/park-estate-walk.jpg"], ["Garment production floor", "/images/sector-light-gg.jpg"], ["Engineering sheds", "/images/infra-sheds-gg.jpg"], ["Printing hall", "/images/sector-other-gg.jpg"], ["Sewing line", "/images/gallery-sewing-gg.jpg"], ["Woodworking at a planing machine", "/images/shed-interior-gg.jpg"], ["Machining and assembly", "/images/sector-assembly-gg.jpg"], ["Multi-storey factory blocks", "/images/shed-loading-gg.jpg"], ["Main entrance", "/images/infra-security-gg.jpg"]] }] },
  "media/videos": { eyebrow: "News & media", title: "Video gallery", lead: "Videos about the park and its resident companies.", blocks: [{ type: "videos" }] },
  "media/publications": { eyebrow: "News & media", title: "Publications and reports", lead: "Investment guides, annual reports and other publications.", blocks: [{ type: "docs", category: "Investment" }] },
  "media/faq": { eyebrow: "News & media", title: "Frequently asked questions", lead: "Common questions from investors, resident companies and the public.", blocks: [{ type: "faq" }] },

  /* ---------- LEGAL ---------- */
  privacy: { eyebrow: "Legal", title: "Privacy notice", lead: "How Gelan Gura Industrial Park collects and uses personal information through this website and its digital services.", blocks: [{ type: "text", heading: "What we collect", body: ["Information you provide in forms and portals (name, contact details, company information, documents), and technical information such as IP address and browser type."] }, { type: "text", heading: "How we use it", body: ["To respond to inquiries, process applications and service requests, operate the portals, improve services and meet legal obligations."] }, { type: "text", heading: "Your rights", body: ["You may request access to or correction of your information by contacting the park. Requests are handled in accordance with applicable Ethiopian law."] }] },
  terms: { eyebrow: "Legal", title: "Terms of use", lead: "Conditions for using this website and digital services.", blocks: [{ type: "text", body: ["Information on this website is provided for general guidance. Official decisions are communicated in writing. Users of the portals are responsible for keeping their credentials secure."] }] },
  accessibility: { eyebrow: "Legal", title: "Accessibility statement", lead: "We aim to make this website usable by everyone.", blocks: [{ type: "text", body: ["The website is designed to meet WCAG 2.1 AA: keyboard navigation, sufficient contrast, descriptive labels, alternative text and readable fonts in English and Ethiopic scripts.", "If you encounter a barrier, please contact us through the helpdesk."] }] },
};
