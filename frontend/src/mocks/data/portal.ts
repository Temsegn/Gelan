/**
 * SAMPLE SEED for portals and back office. Deterministic (no Date.now) so server and client agree.
 * "Today" for the demo is 2026-12-17.
 */
import { caseKinds, type CaseKind, type CaseRecord, type Priority } from "@/lib/cases";
import { demoUsers, getUser } from "@/lib/auth/roles";
import { sectors } from "./sectors";
import { tenants } from "./content";

export const TODAY = "2026-12-17T09:00:00Z";
const day = 86400000;
const t0 = new Date(TODAY).getTime();
const ago = (d: number, h = 0) => new Date(t0 - d * day - h * 3600000).toISOString();

// Deterministic PRNG
let seed = 42;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

/* ---------------- External parties (investors / tenants / suppliers / public) ---------------- */
const investors = [
  { id: "u-investor", name: "Liang Wei", org: "Horizon Agro Investments Ltd", email: "liang.wei@horizon-agro.example", country: "China" },
  { id: "x-inv-2", name: "Amira Hassan", org: "Nile Delta Foods", email: "amira@niledelta.example", country: "Egypt" },
  { id: "x-inv-3", name: "Rajesh Iyer", org: "Sundaram Textiles", email: "rajesh@sundaram.example", country: "India" },
  { id: "x-inv-4", name: "Tewodros Lemma", org: "Lemma Industrial Group", email: "tewodros@lemma.example", country: "Ethiopia" },
  { id: "x-inv-5", name: "Elif Demir", org: "Anatolia Packaging", email: "elif@anatolia.example", country: "Türkiye" },
  { id: "x-inv-6", name: "Kwame Mensah", org: "Volta Agro-Processing", email: "kwame@volta.example", country: "Ghana" },
  { id: "x-inv-7", name: "Sara Gebremedhin", org: "Axum Building Materials", email: "sara@axum.example", country: "Ethiopia" },
  { id: "x-inv-8", name: "Jonas Becker", org: "Becker Maschinenbau", email: "jonas@becker.example", country: "Germany" },
  { id: "x-inv-9", name: "Fatima Noor", org: "Gulf Dairy Holdings", email: "fatima@gulfdairy.example", country: "UAE" },
];

const tenantContacts = tenants.map((t, i) => ({
  id: t.id === "t-1" ? "u-tenant" : t.id === "t-6" ? "u-supplier" : `x-ten-${i}`,
  name: ["Bethlehem Tadesse", "Mulu Ayele", "Getnet Abera", "Saba Tesfaye", "Yared Mekonnen", "Henok Desta", "Lidya Fikru", "Nahom Berhane"][i],
  org: t.name,
  email: `ops@${t.slug}.example`,
  shed: t.shedCode ?? "",
}));

const publicPeople = [
  { id: "x-pub-1", name: "Mikael Tsegaye", email: "mikael@example.com" },
  { id: "x-pub-2", name: "Aster Wolde", email: "aster@example.com" },
  { id: "x-pub-3", name: "Daniel Okafor", email: "daniel@example.com" },
  { id: "x-pub-4", name: "Ruth Alemayehu", email: "ruth@example.com" },
];

const staffByDept: Record<string, string> = {
  Investment: "u-invest",
  Infrastructure: "u-infra",
  "Resident Company Services": "u-tenantoff",
  "Customer Service": "u-support",
  "Human Resources": "u-hr",
  Marketplace: "u-tenantoff",
};

/* ---------------- Case factory ---------------- */
let counter = 1000;
function mk(
  kind: CaseKind,
  opts: {
    title: string;
    owner: { id: string; name: string; org?: string; email: string };
    status: string;
    daysAgo: number;
    category?: string;
    priority?: Priority;
    fields?: [string, string][];
    docs?: string[];
    counterpartId?: string;
    thread?: [side: "customer" | "staff", body: string][];
  },
): CaseRecord {
  const cfg = caseKinds[kind];
  const createdAt = ago(opts.daysAgo, Math.floor(rnd() * 8));
  const idx = cfg.statuses.indexOf(opts.status);
  const path = cfg.statuses.slice(cfg.statuses[0] === "draft" ? 1 : 0, Math.max(idx, 0) + 1).filter((s) => !["rejected", "declined", "cancelled"].includes(s) || s === opts.status);
  const assigneeId = idx > 0 && cfg.statuses[0] !== "draft" ? staffByDept[cfg.department] : idx > 1 ? staffByDept[cfg.department] : undefined;
  const staff = getUser(staffByDept[cfg.department] ?? "u-support");
  const stepDays = opts.daysAgo / Math.max(path.length, 1);
  const history = path.map((s, i) => ({
    status: s,
    at: new Date(new Date(createdAt).getTime() + i * stepDays * day * 0.8).toISOString(),
    by: i === 0 ? opts.owner.name : (staff?.name ?? "Park staff"),
    note: i === 0 ? undefined : s === "documents-requested" ? "Please upload the audited financial statements." : undefined,
  }));
  const updatedAt = history[history.length - 1]?.at ?? createdAt;
  counter += 1;
  return {
    ref: `${cfg.prefix}-2026-${String(counter).padStart(6, "0")}`,
    kind,
    title: opts.title,
    status: opts.status,
    ownerId: opts.owner.id,
    ownerName: opts.owner.name,
    ownerOrg: opts.owner.org,
    ownerEmail: opts.owner.email,
    category: opts.category,
    priority: opts.priority ?? "normal",
    department: cfg.department,
    assigneeId,
    counterpartId: opts.counterpartId,
    createdAt,
    updatedAt,
    dueAt: new Date(new Date(createdAt).getTime() + cfg.slaHours * 3600000).toISOString(),
    fields: (opts.fields ?? []).map(([label, value]) => ({ label, value })),
    documents: (opts.docs ?? []).map((name) => ({ name, sizeKb: 120 + Math.floor(rnd() * 2400), uploadedAt: createdAt, by: opts.owner.name })),
    history,
    messages: (opts.thread ?? []).map(([side, body], i) => ({
      id: `m-${counter}-${i}`,
      at: new Date(new Date(createdAt).getTime() + (i + 1) * 5 * 3600000).toISOString(),
      byId: side === "customer" ? opts.owner.id : (staff?.id ?? "u-support"),
      byName: side === "customer" ? opts.owner.name : (staff?.name ?? "Park staff"),
      side,
      body,
    })),
  };
}

const sectorNames = sectors.map((s) => s.name.en);
const amounts = ["USD 2.5 million", "USD 5 million", "USD 8 million", "USD 12 million", "USD 1.2 million", "USD 20 million"];

function seedCases(): CaseRecord[] {
  const out: CaseRecord[] = [];

  // Investment inquiries (public + investors)
  const inqStatuses = ["submitted", "submitted", "under-review", "under-review", "responded", "responded", "closed"];
  investors.forEach((inv, i) => {
    const sector = sectorNames[i % sectorNames.length];
    out.push(
      mk("investment-inquiry", {
        title: `${sector} — space inquiry`,
        owner: inv,
        status: inv.id === "u-investor" ? "responded" : inqStatuses[i % inqStatuses.length],
        daysAgo: 4 + i * 9,
        category: sector,
        fields: [
          ["Company", inv.org],
          ["Country", inv.country],
          ["Proposed sector", sector],
          ["Estimated investment", amounts[i % amounts.length]],
          ["Space requirement", pick(["Standard shed 2,750 m²", "Large shed 5,500 m²", "Serviced land 2 ha", "Small shed 1,100 m²"])],
          ["Project description", "Establishment of a production facility serving the domestic market with export potential."],
        ],
        docs: i % 2 ? ["Company profile.pdf"] : [],
        thread: inv.id === "u-investor" ? [["customer", "We would like to know the availability of large sheds in Q1."], ["staff", "Thank you. Shed A-08 (5,500 m², crane-ready) is available. We invite you to submit a full application through the Investor Portal."]] : [],
      }),
    );
  });

  // Investment applications
  const appStatuses = ["submitted", "screening", "documents-requested", "evaluation", "evaluation", "approved", "allocated", "rejected"];
  investors.slice(0, 8).forEach((inv, i) => {
    const sector = sectorNames[(i + 2) % sectorNames.length];
    out.push(
      mk("investment-application", {
        title: `${inv.org} — ${sector}`,
        owner: inv,
        status: inv.id === "u-investor" ? "documents-requested" : appStatuses[i % appStatuses.length],
        daysAgo: 12 + i * 11,
        category: sector,
        priority: i % 3 === 0 ? "high" : "normal",
        fields: [
          ["Company", inv.org],
          ["Country of registration", inv.country],
          ["Sector", sector],
          ["Investment capital", amounts[(i + 1) % amounts.length]],
          ["Facility requested", pick(["Shed A-08", "Shed A-02", "Shed A-11", "Serviced land plot L-04"])],
          ["Expected employment", `${80 + i * 45}`],
          ["Production start", "Q3 2027"],
        ],
        docs: ["Business plan.pdf", "Certificate of incorporation.pdf", "Passport copy — director.pdf"],
        thread:
          inv.id === "u-investor"
            ? [
                ["staff", "Thank you for your application. Screening is complete. Please upload audited financial statements for the last two years."],
                ["customer", "Noted — our auditors will issue the 2025 statements next week. We will upload them then."],
              ]
            : [],
      }),
    );
  });
  // Investor draft
  out.push(mk("investment-application", { title: "Horizon Agro — Phase II expansion (draft)", owner: investors[0], status: "draft", daysAgo: 2, category: sectorNames[0], fields: [["Sector", sectorNames[0]]] }));

  // Resident company service requests
  const reqStatuses = ["submitted", "assigned", "in-progress", "in-progress", "resolved", "closed"];
  const utilTitles = ["Additional 200 kVA power allocation", "Industrial water meter replacement", "Fibre internet connection", "Three-phase connection for new line"];
  const maintTitles = ["Roof leak above production bay", "Loading dock door not closing", "Drainage blockage at shed entrance", "Perimeter lighting failure", "Fire hydrant inspection"];
  const svcTitles = ["Work permit support for expatriate staff", "Customs clearance facilitation", "Access cards for 40 new employees", "Construction permit for mezzanine"];
  tenantContacts.forEach((tc, i) => {
    for (let k = 0; k < (tc.id === "u-tenant" ? 3 : 2); k++) {
      const kind: CaseKind = (["utility-request", "maintenance-request", "service-request"] as const)[(i + k) % 3];
      const titles = kind === "utility-request" ? utilTitles : kind === "maintenance-request" ? maintTitles : svcTitles;
      out.push(
        mk(kind, {
          title: titles[(i + k) % titles.length],
          owner: tc,
          status: reqStatuses[(i * 2 + k) % reqStatuses.length],
          daysAgo: 1 + ((i * 5 + k * 7) % 40),
          category: kind === "utility-request" ? pick(["Power", "Water", "Telecom"]) : kind === "maintenance-request" ? pick(["Building", "Electrical", "Plumbing", "Safety"]) : pick(["Permits", "Facilitation", "Access"]),
          priority: (["normal", "high", "normal", "urgent", "low"] as Priority[])[(i + k) % 5],
          fields: [
            ["Company", tc.org],
            ["Shed", tc.shed],
            ["Description", "Details provided by the resident company in the request form."],
          ],
          docs: k === 0 ? ["Photo-1.jpg"] : [],
          thread: tc.id === "u-tenant" && k === 0 ? [["customer", "The issue is affecting line 2. Please treat as urgent."], ["staff", "A technician has been assigned and will visit today at 14:00."]] : [],
        }),
      );
    }
  });
  // Complaints
  ["Delayed response to water outage", "Noise from neighbouring construction", "Billing discrepancy for November"].forEach((t, i) =>
    out.push(mk("complaint", { title: t, owner: tenantContacts[i], status: ["received", "investigating", "resolved"][i], daysAgo: 3 + i * 6, category: pick(["Service quality", "Utilities", "Billing"]), priority: i === 0 ? "high" : "normal", fields: [["Company", tenantContacts[i].org]] })),
  );
  // Profile updates
  out.push(mk("profile-update", { title: "Abay Foods PLC — updated company description and products", owner: tenantContacts[0], status: "pending", daysAgo: 1, fields: [["Field", "Description, products"], ["New description", "Flour milling, pasta and biscuit production for domestic and regional markets."]] }));
  out.push(mk("profile-update", { title: "Horn Precast — new logo and website", owner: tenantContacts[6], status: "pending", daysAgo: 3, fields: [["Field", "Logo, website"]] }));

  // Helpdesk tickets (public and mixed)
  const ticketCats = ["General inquiry", "Website", "Investment information", "Utilities", "Access & security", "Complaint"];
  const ticketStatuses = ["open", "open", "assigned", "in-progress", "awaiting-customer", "resolved", "resolved", "closed"];
  for (let i = 0; i < 18; i++) {
    const who = i % 3 === 0 ? tenantContacts[i % tenantContacts.length] : publicPeople[i % publicPeople.length];
    out.push(
      mk("ticket", {
        title: pick(["Request for investment guide", "Unable to download tender document", "Visit request for delegation", "Question on shed rental terms", "Gate access for contractor", "Job vacancy inquiry", "Power outage notice clarification"]),
        owner: who,
        status: ticketStatuses[i % ticketStatuses.length],
        daysAgo: (i * 3) % 45,
        category: ticketCats[i % ticketCats.length],
        priority: (["low", "normal", "normal", "high", "urgent"] as Priority[])[i % 5],
        fields: [["Channel", pick(["Web form", "Email", "Phone", "Walk-in"])]],
        thread: i % 4 === 0 ? [["customer", "Could you please advise?"], ["staff", "Thank you for contacting us. We are reviewing your request."]] : [],
      }),
    );
  }

  // Leave requests
  const staff = demoUsers.filter((u) => !["investor", "tenant", "supplier"].includes(u.role));
  staff.forEach((s, i) => {
    out.push(
      mk("leave", {
        title: `${pick(["Annual", "Annual", "Sick", "Maternity", "Compassionate"])} leave — ${2 + (i % 6)} days`,
        owner: { id: s.id, name: s.name, email: s.email, org: s.department },
        status: ["pending", "approved", "approved", "rejected", "pending"][i % 5],
        daysAgo: 1 + i * 2,
        category: "Annual",
        fields: [
          ["From", new Date(t0 + (i + 3) * day).toISOString().slice(0, 10)],
          ["To", new Date(t0 + (i + 3 + 2 + (i % 6)) * day).toISOString().slice(0, 10)],
          ["Reason", "Personal"],
        ],
      }),
    );
  });

  // Product inquiries & connection requests to the supplier user
  const buyers = [
    { id: "x-buy-1", name: "Olivia Martins", org: "Lisbon Leather Imports", email: "olivia@lisbon.example" },
    { id: "x-buy-2", name: "Yusuf Ali", org: "Mombasa Trading Co.", email: "yusuf@mombasa.example" },
    { id: "x-buy-3", name: "Chen Hao", org: "Shenzhen Retail Group", email: "chen@szrg.example" },
    { id: "x-buy-4", name: "Abeba Girma", org: "Addis Supermarkets", email: "abeba@addis-super.example" },
  ];
  buyers.forEach((b, i) => {
    out.push(
      mk("product-inquiry", {
        title: i < 2 ? "Leather Briefcase — bulk order inquiry" : i === 2 ? "Durum Wheat Pasta — export pricing" : "UHT Milk — supply contract",
        owner: b,
        status: ["new", "replied", "new", "closed"][i],
        daysAgo: 1 + i * 4,
        counterpartId: i < 2 ? "u-supplier" : "u-tenant",
        fields: [
          ["Buyer company", b.org],
          ["Quantity", ["500 units", "1,200 units", "2 containers", "10,000 L / month"][i]],
          ["Destination", ["Portugal", "Kenya", "China", "Ethiopia"][i]],
        ],
        thread: i === 1 ? [["customer", "Please share FOB pricing for 1,200 units."], ["staff", "Thank you — FOB Djibouti price list attached. Lead time 6 weeks."]] : [],
      }),
    );
  });
  out.push(mk("connection", { title: "Supply partnership — leather trims", owner: { id: "x-sup-1", name: "Kidist Haile", org: "Modjo Tannery", email: "kidist@modjo.example" }, status: "pending", daysAgo: 2, counterpartId: "u-supplier", fields: [["Proposal", "Regular supply of finished leather trims."]] }));
  out.push(mk("connection", { title: "Distribution in Europe", owner: buyers[0], status: "accepted", daysAgo: 20, counterpartId: "u-supplier", fields: [["Proposal", "Exclusive distribution for Portugal and Spain."]] }));
  out.push(mk("connection", { title: "Packaging supply", owner: { id: "x-ten-3", name: "Saba Tesfaye", org: "Sheger Packaging", email: "ops@sheger-packaging.example" }, status: "pending", daysAgo: 5, counterpartId: "u-tenant", fields: [["Proposal", "Supply of printed cartons for pasta line."]] }));

  return out;
}

/* ---------------- Marketplace products (with approval state) ---------------- */
export interface MarketProduct {
  id: string;
  slug: string;
  name: string;
  supplierId: string;
  company: string;
  category: string;
  market: "local" | "export" | "both";
  description: string;
  moq?: string;
  priceNote?: string;
  status: "draft" | "pending" | "approved" | "rejected";
  updatedAt: string;
}

function seedProducts(): MarketProduct[] {
  const base: MarketProduct[] = [
    { id: "p-1", slug: "durum-pasta", name: "Durum Wheat Pasta", supplierId: "u-tenant", company: "Abay Foods PLC", category: "Food & Beverage", market: "both", description: "Spaghetti, macaroni and short-cut pasta in retail and bulk packs.", moq: "1 pallet", status: "approved", updatedAt: ago(30) },
    { id: "p-2", slug: "workwear-fabric", name: "Workwear Twill Fabric", supplierId: "x-ten-1", company: "Entoto Textiles", category: "Textiles", market: "export", description: "Durable cotton-polyester twill for industrial uniforms.", moq: "2,000 m", status: "approved", updatedAt: ago(40) },
    { id: "p-3", slug: "irrigation-pump", name: "Surface Irrigation Pump", supplierId: "x-ten-2", company: "Rift Valley Engineering", category: "Machinery", market: "local", description: "Diesel and electric surface pumps for smallholder irrigation.", status: "approved", updatedAt: ago(25) },
    { id: "p-4", slug: "corrugated-cartons", name: "Corrugated Cartons", supplierId: "x-ten-3", company: "Sheger Packaging", category: "Packaging", market: "local", description: "Custom-printed 3- and 5-ply cartons.", moq: "5,000 units", status: "approved", updatedAt: ago(18) },
    { id: "p-5", slug: "uht-milk", name: "UHT Milk", supplierId: "x-ten-4", company: "Awash Dairy Products", category: "Food & Beverage", market: "local", description: "Long-life milk in 500 ml and 1 L cartons.", status: "approved", updatedAt: ago(12) },
    { id: "p-6", slug: "leather-briefcase", name: "Leather Briefcase", supplierId: "u-supplier", company: "Blue Nile Leather Works", category: "Leather Goods", market: "export", description: "Full-grain leather briefcases.", moq: "200 units", priceNote: "FOB Djibouti on request", status: "approved", updatedAt: ago(9) },
    { id: "p-7", slug: "paving-blocks", name: "Interlocking Paving Blocks", supplierId: "x-ten-6", company: "Horn Precast", category: "Building Materials", market: "local", description: "Vibro-pressed paving blocks in standard profiles.", status: "approved", updatedAt: ago(15) },
    { id: "p-8", slug: "leather-belts", name: "Leather Belts", supplierId: "u-supplier", company: "Blue Nile Leather Works", category: "Leather Goods", market: "both", description: "Hand-finished leather belts in 6 colours.", moq: "500 units", status: "pending", updatedAt: ago(1) },
    { id: "p-9", slug: "pasta-biscuits", name: "Tea Biscuits", supplierId: "u-tenant", company: "Abay Foods PLC", category: "Food & Beverage", market: "local", description: "Tea biscuits in family packs.", status: "pending", updatedAt: ago(2) },
    { id: "p-10", slug: "plastic-crates", name: "Plastic Crates", supplierId: "x-ten-7", company: "Zagwe Plastics", category: "Packaging", market: "local", description: "Stackable HDPE crates.", status: "pending", updatedAt: ago(3) },
    { id: "p-11", slug: "leather-wallet", name: "Leather Wallet (draft)", supplierId: "u-supplier", company: "Blue Nile Leather Works", category: "Leather Goods", market: "export", description: "Bifold wallet.", status: "draft", updatedAt: ago(0, 3) },
  ];
  return base;
}

/* ---------------- CMS content ---------------- */
export type ContentStatus = "draft" | "in-review" | "approved" | "published" | "archived";
export interface ContentItem {
  id: string;
  type: "page" | "news" | "announcement" | "event" | "tender" | "faq" | "banner";
  title: string;
  slug: string;
  status: ContentStatus;
  authorId: string;
  updatedAt: string;
  locales: Record<string, boolean>;
  body: Record<string, string>;
  versions: { v: number; at: string; by: string; note: string }[];
}

function seedContent(): ContentItem[] {
  const L = (am: boolean, om = false) => ({ en: true, am, om });
  const items: [ContentItem["type"], string, ContentStatus, number, boolean][] = [
    ["page", "About the Park", "published", 40, true],
    ["page", "Investment Procedures", "published", 33, true],
    ["page", "Investment Incentives", "in-review", 2, false],
    ["page", "Park Operating Guidelines", "published", 60, false],
    ["page", "Privacy Notice", "draft", 1, false],
    ["news", "Design review begins for Phase II expansion", "published", 9, true],
    ["news", "Investor delegation tours available factory sheds", "published", 20, false],
    ["news", "Resident leather manufacturer completes first export shipment", "approved", 3, false],
    ["news", "Park hosts quarterly resident company coordination meeting", "draft", 0, false],
    ["announcement", "Scheduled power maintenance — North Zone", "published", 5, true],
    ["announcement", "Call for applications: factory shed allocation", "published", 17, false],
    ["announcement", "Holiday office hours — Genna", "in-review", 1, true],
    ["event", "Industrial Investment Forum 2027", "published", 16, false],
    ["tender", "Supply and installation of CCTV system — Phase I", "published", 15, false],
    ["faq", "How do I apply for a factory shed?", "published", 50, true],
    ["banner", "Homepage hero — Investment", "published", 30, true],
  ];
  return items.map(([type, title, status, d, am], i) => ({
    id: `c-${i + 1}`,
    type,
    title,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    status,
    authorId: i % 3 === 0 ? "u-webadmin" : "u-editor",
    updatedAt: ago(d, 2),
    locales: L(am, i % 4 === 0),
    body: {
      en: `<p>${title}. This is sample body content managed in the CMS. Editors can format text, add links and images, and submit for approval.</p>`,
      ...(am ? { am: "<p>ይህ በይዘት ማስተዳደሪያ ሥርዓቱ የሚተዳደር የናሙና ይዘት ነው።</p>" } : {}),
    },
    versions: Array.from({ length: 1 + (i % 4) }, (_, v) => ({ v: v + 1, at: ago(d + (3 - v), 1), by: v % 2 ? "Yonas Bekele" : "Hana Girma", note: v === 0 ? "Created" : pick(["Edited body", "Updated title", "Added Amharic translation", "Approved"]) })),
  }));
}

/* ---------------- Notifications ---------------- */
export interface Notice {
  id: string;
  userId: string;
  title: string;
  body: string;
  href: string;
  at: string;
  read: boolean;
}
function seedNotifications(cases: CaseRecord[]): Notice[] {
  const n: Notice[] = [];
  const add = (userId: string, title: string, body: string, href: string, d: number, read = false) => n.push({ id: `n-${n.length + 1}`, userId, title, body, href, at: ago(d, 1), read });
  const app = cases.find((c) => c.ownerId === "u-investor" && c.kind === "investment-application" && c.status === "documents-requested");
  if (app) add("u-investor", "Documents requested", `${app.ref}: please upload audited financial statements.`, `/portal/investor/applications/${app.ref}`, 1);
  add("u-investor", "Inquiry responded", "The investment office replied to your inquiry.", "/portal/investor/inquiries", 6, true);
  const tr = cases.find((c) => c.ownerId === "u-tenant" && c.status === "in-progress");
  if (tr) add("u-tenant", "Request in progress", `${tr.ref} is being handled.`, `/portal/tenant/requests/${tr.ref}`, 0);
  add("u-tenant", "Scheduled power maintenance", "North Zone, 20 December 08:00–12:00.", "/portal/tenant/announcements", 5);
  add("u-tenant", "Invoice issued", "December service charge invoice is available.", "/portal/tenant/billing", 2, true);
  add("u-supplier", "New product inquiry", "Lisbon Leather Imports asked about Leather Briefcase.", "/portal/supplier/inquiries", 1);
  add("u-supplier", "Connection request", "Modjo Tannery wants to connect.", "/portal/supplier/connections", 2);
  for (const s of ["u-invest", "u-tenantoff", "u-support", "u-hr", "u-approver", "u-exec", "u-admin", "u-infra"]) add(s, "New items in your queue", "There are new items awaiting action.", "/admin", 0);
  add("u-approver", "Content awaiting approval", "2 items submitted for review.", "/admin/cms?status=in-review", 1);
  return n;
}

/* ---------------- Audit log ---------------- */
export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  detail: string;
  ip: string;
}
function seedAudit(): AuditEntry[] {
  const rows: [string, string, string, string, string][] = [
    ["Selam Tesfaye", "system-admin", "user.role.update", "User u-finance", "Role changed: content-editor → finance-officer"],
    ["Yonas Bekele", "content-approver", "content.publish", "News c-6", "Published 'Design review begins for Phase II expansion'"],
    ["Meron Haile", "investment-officer", "case.status", "APP-2026-001012", "screening → documents-requested"],
    ["Abebe Kebede", "tenant-officer", "case.assign", "MR-2026-001020", "Assigned to Tigist Mulugeta"],
    ["Hana Girma", "content-editor", "content.submit", "Page c-3", "Submitted 'Investment Incentives' for review"],
    ["Selam Tesfaye", "system-admin", "auth.mfa.enforce", "Role executive", "MFA enforced for privileged role"],
    ["Samuel Getachew", "support-officer", "case.resolve", "TKT-2026-001041", "Resolved with response"],
    ["Rahel Assefa", "hr-officer", "case.status", "LV-2026-001062", "pending → approved"],
    ["Dawit Alemu", "web-admin", "menu.update", "Main navigation", "Reordered 'Invest' submenu"],
    ["System", "system", "backup.complete", "Database", "Nightly backup completed (2.1 GB)"],
  ];
  return rows.map(([actor, role, action, entity, detail], i) => ({ id: `a-${i}`, at: ago(i * 0.7, i), actor, role, action, entity, detail, ip: `10.20.1.${10 + i}` }));
}

/* ---------------- Employee portal ---------------- */
export const employees = [
  ...demoUsers.filter((u) => !["investor", "tenant", "supplier"].includes(u.role)).map((u) => ({ id: u.id, name: u.name, title: u.title ?? "", department: u.department ?? "", email: u.email, phone: u.phone ?? "", location: "Administration Building" })),
  { id: "e-1", name: "Mesfin Gebre", title: "Security Supervisor", department: "Security", email: "mesfin.g@gelangura.example", phone: "+251 11 000 0120", location: "Main Gate" },
  { id: "e-2", name: "Eden Solomon", title: "Accountant", department: "Finance", email: "eden.s@gelangura.example", phone: "+251 11 000 0121", location: "Administration Building" },
  { id: "e-3", name: "Biniam Tesfay", title: "Electrical Technician", department: "Infrastructure", email: "biniam.t@gelangura.example", phone: "+251 11 000 0122", location: "Substation" },
  { id: "e-4", name: "Martha Lemma", title: "Records Officer", department: "Administration", email: "martha.l@gelangura.example", phone: "+251 11 000 0123", location: "Administration Building" },
  { id: "e-5", name: "Ephrem Kassa", title: "Investment Officer", department: "Investment", email: "ephrem.k@gelangura.example", phone: "+251 11 000 0124", location: "Business Services Centre" },
  { id: "e-6", name: "Selamawit Abebe", title: "Receptionist", department: "Customer Service", email: "selamawit.a@gelangura.example", phone: "+251 11 000 0125", location: "Business Services Centre" },
];

export const internalAnnouncements = [
  { id: "ia-1", title: "Staff meeting — annual plan review", body: "All department heads and staff are invited to the annual plan review on 23 December at 09:00 in the main hall.", at: ago(1), author: "Mekdes Tadesse", category: "Management", pinned: true },
  { id: "ia-2", title: "New leave policy effective January 2027", body: "The revised leave policy is available under HR documents. Key change: carry-over limited to 10 days.", at: ago(4), author: "Rahel Assefa", category: "HR", pinned: false },
  { id: "ia-3", title: "ICT: mandatory password reset", body: "All staff must reset their passwords before 31 December. Multi-factor authentication is now required for administrative accounts.", at: ago(6), author: "Selam Tesfaye", category: "ICT", pinned: false },
  { id: "ia-4", title: "Fire drill — Administration Building", body: "A fire evacuation drill will take place on 19 December at 10:30.", at: ago(8), author: "Mesfin Gebre", category: "Safety", pinned: false },
];

export const adminNotices = [
  { id: "an-1", ref: "ADM/2026/118", title: "Office hours during Genna holiday", at: ago(2) },
  { id: "an-2", ref: "ADM/2026/117", title: "Fuel allowance claims — December deadline", at: ago(5) },
  { id: "an-3", ref: "ADM/2026/115", title: "Updated vehicle request procedure", at: ago(12) },
];

export const internalDocuments = [
  { id: "id-1", title: "HR Manual (2026 revision)", category: "HR", type: "PDF", sizeKb: 2300, at: ago(30) },
  { id: "id-2", title: "Leave Policy 2027", category: "HR", type: "PDF", sizeKb: 410, at: ago(4) },
  { id: "id-3", title: "Procurement Procedure", category: "Finance", type: "PDF", sizeKb: 980, at: ago(60) },
  { id: "id-4", title: "Emergency Response Plan", category: "Safety", type: "PDF", sizeKb: 1500, at: ago(90) },
  { id: "id-5", title: "Annual Work Plan 2027 (draft)", category: "Management", type: "DOCX", sizeKb: 640, at: ago(3) },
  { id: "id-6", title: "Expense Claim Form", category: "Finance", type: "XLSX", sizeKb: 85, at: ago(120) },
];

export const leaveBalances = { annual: { total: 20, used: 7 }, sick: { total: 10, used: 2 }, compassionate: { total: 5, used: 0 } };

export const staffChannels = [
  { id: "ch-1", name: "All staff", messages: [
    { by: "Mekdes Tadesse", at: ago(0, 4), body: "Reminder: annual plan review on 23 December." },
    { by: "Selam Tesfaye", at: ago(0, 2), body: "The new employee portal is live — please report any issues to ICT." },
  ] },
  { id: "ch-2", name: "Investment team", messages: [
    { by: "Meron Haile", at: ago(1, 3), body: "Horizon Agro will upload their financials next week." },
    { by: "Ephrem Kassa", at: ago(1, 1), body: "Noted. I will prepare the evaluation sheet." },
  ] },
  { id: "ch-3", name: "Resident company services", messages: [{ by: "Abebe Kebede", at: ago(0, 5), body: "Roof leak at A-01 — Tigist's team is on site." }] },
];

/* ---------------- Tenant billing & facility ---------------- */
export const invoices = [
  { id: "inv-1", ref: "INV-2026-1201", period: "December 2026", item: "Service charge", amount: 48500, status: "unpaid", due: "2026-12-31" },
  { id: "inv-2", ref: "INV-2026-1202", period: "November 2026", item: "Electricity (metered)", amount: 312400, status: "unpaid", due: "2026-12-20" },
  { id: "inv-3", ref: "INV-2026-1105", period: "November 2026", item: "Service charge", amount: 48500, status: "paid", due: "2026-11-30" },
  { id: "inv-4", ref: "INV-2026-1106", period: "October 2026", item: "Water (metered)", amount: 21800, status: "paid", due: "2026-11-15" },
  { id: "inv-5", ref: "INV-2026-1012", period: "October 2026", item: "Shed lease — Q4", amount: 1250000, status: "paid", due: "2026-10-05" },
];

export const utilityStatus = [
  { system: "Power — North Zone feeder", status: "operational", note: "Maintenance scheduled 20 Dec" },
  { system: "Power — South Zone feeder", status: "operational", note: "" },
  { system: "Industrial water supply", status: "degraded", note: "Reduced pressure, pump 2 under repair" },
  { system: "Wastewater treatment plant", status: "operational", note: "" },
  { system: "Fibre backbone", status: "operational", note: "" },
  { system: "Perimeter CCTV", status: "outage", note: "Cameras 14–18 offline" },
];

export const utilityConsumption = [
  { month: "Jul", power: 1820, water: 21.4 },
  { month: "Aug", power: 1905, water: 22.1 },
  { month: "Sep", power: 1988, water: 22.9 },
  { month: "Oct", power: 2110, water: 24.0 },
  { month: "Nov", power: 2240, water: 24.6 },
  { month: "Dec", power: 2190, water: 23.8 },
];

export const websiteTraffic = [
  { month: "Jul", visitors: 4200, pageviews: 13100 },
  { month: "Aug", visitors: 4650, pageviews: 14800 },
  { month: "Sep", visitors: 5100, pageviews: 16900 },
  { month: "Oct", visitors: 6020, pageviews: 19400 },
  { month: "Nov", visitors: 7340, pageviews: 23800 },
  { month: "Dec", visitors: 5210, pageviews: 16700 },
];

export const employmentByTenant = tenants.map((t, i) => ({ company: t.name, employees: [180, 420, 75, 90, 160, 210, 70, 65][i], verified: false }));

/* ---------------- Root seed ---------------- */
export interface DemoDB {
  version: number;
  cases: CaseRecord[];
  products: MarketProduct[];
  content: ContentItem[];
  notifications: Notice[];
  audit: AuditEntry[];
  /** Account state managed by the System Administrator. Invited accounts also carry name, email and department. */
  users: { id: string; active: boolean; role: string; mfa: boolean; name?: string; email?: string; department?: string; invited?: boolean }[];
  /** Permission keys (`module:action`) per role, when changed from the defaults. */
  rolePerms: Record<string, string[]>;
}

export function buildSeed(): DemoDB {
  seed = 42;
  counter = 1000;
  const cases = seedCases();
  return {
    version: 5,
    cases,
    products: seedProducts(),
    content: seedContent(),
    notifications: seedNotifications(cases),
    audit: seedAudit(),
    users: demoUsers.map((u) => ({ id: u.id, active: u.active, role: u.role, mfa: u.mfa })),
    rolePerms: {},
  };
}
