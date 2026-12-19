"use client";

/**
 * Dashboard indicators, computed from live records and limited to what the viewer's role may see.
 * Each figure maps to a future reporting endpoint (/reports/indicators?period=&department=).
 */
import { useMemo } from "react";
import { caseVisible, scopeFor } from "@/lib/auth/access";
import type { Role } from "@/lib/auth/roles";
import { billingRows, isOverdue } from "@/lib/billing";
import { caseKinds, helpdeskKinds, isClosed, slaState, statusLabel, tenantServiceKinds, type CaseRecord } from "@/lib/cases";
import { useDB } from "@/lib/db/store";
import { tenants } from "@/mocks/data/content";
import { employmentByTenant, TODAY, utilityStatus } from "@/mocks/data/portal";
import { getSector, sectors } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";

export const PERIODS = [
  { id: "7", label: "Last 7 days" },
  { id: "30", label: "Last 30 days" },
  { id: "90", label: "Last 90 days" },
  { id: "365", label: "Last 12 months" },
] as const;
export type PeriodId = (typeof PERIODS)[number]["id"];

export const DEPARTMENTS = ["All departments", "Investment", "Resident Company Services", "Infrastructure", "Customer Service", "Marketplace", "Human Resources"];

const DAY = 86400000;
const fmtShort = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const APP_STAGES = ["submitted", "screening", "documents-requested", "evaluation", "approved", "allocated", "rejected"] as const;
export const COMPLAINT_STAGES = ["received", "open", "investigating", "in-progress", "resolved"] as const;

export function useDashboard(role: Role, period: PeriodId, dept: string) {
  const db = useDB();
  return useMemo(() => {
    if (!db) return null;
    const now = new Date(TODAY).getTime();
    const days = Number(period);
    const since = now - days * DAY;
    const prevSince = since - days * DAY;
    const at = (c: CaseRecord) => new Date(c.createdAt).getTime();
    const deptOk = (c: CaseRecord) => dept === DEPARTMENTS[0] || c.department === dept;

    // Everything the role may see, regardless of period.
    const visible = db.cases.filter((c) => c.status !== "draft" && caseVisible(db, role, c) && deptOk(c));
    const all = visible.filter((c) => at(c) >= since);
    const prev = visible.filter((c) => at(c) >= prevSince && at(c) < since);
    const kind = (rows: CaseRecord[], ...k: CaseRecord["kind"][]) => rows.filter((c) => k.includes(c.kind));

    const inquiries = kind(all, "investment-inquiry");
    const apps = kind(all, "investment-application");
    const tenantReqs = all.filter((c) => tenantServiceKinds.includes(c.kind) && c.kind !== "profile-update");
    const complaints = all.filter((c) => c.kind === "complaint" || (c.kind === "ticket" && c.category === "Complaint"));
    const tickets = all.filter((c) => helpdeskKinds.includes(c.kind));
    const leave = kind(all, "leave");
    const profileQ = kind(visible, "profile-update").filter((c) => !isClosed(c));

    const investors = new Set(db.cases.filter((c) => c.kind.startsWith("investment")).map((c) => c.ownerId)).size;

    // Trend buckets: daily (7 d), weekly (30 d), fortnightly (90 d), monthly (12 m)
    const buckets = days === 7 ? 7 : days === 30 ? 5 : days === 90 ? 7 : 12;
    const span = (days * DAY) / buckets;
    const trend = Array.from({ length: buckets }, (_, i) => {
      const s = since + i * span;
      const e = s + span;
      const n = (k: string) => visible.filter((c) => c.kind === k && at(c) >= s && at(c) < e).length;
      return { name: fmtShort(e), inquiries: n("investment-inquiry"), applications: n("investment-application") };
    });

    const appStatus = APP_STAGES.map((s) => ({ id: s, name: statusLabel(s), value: apps.filter((a) => a.status === s).length }));
    const complaintStatus = COMPLAINT_STAGES.map((s) => ({ id: s, name: statusLabel(s), value: complaints.filter((c) => c.status === s).length }));
    const reqTypes: [string, CaseRecord["kind"]][] = [
      ["Utility", "utility-request"],
      ["Maintenance", "maintenance-request"],
      ["Service", "service-request"],
      ["Complaint", "complaint"],
    ];
    const reqByType = reqTypes.map(([name, k]) => ({ name, value: tenantReqs.filter((c) => c.kind === k).length }));

    // Sheds
    const operational = sheds.filter((s) => s.status !== "under-construction");
    const shedCount = (st: string, z?: string) => sheds.filter((s) => s.status === st && (!z || s.zone === z)).length;
    const occupancy = {
      operational: operational.length,
      occupied: shedCount("occupied"),
      reserved: shedCount("reserved"),
      available: shedCount("available"),
      construction: shedCount("under-construction"),
      pct: Math.round((shedCount("occupied") / operational.length) * 100),
      zones: (["North", "South"] as const).map((z) => ({ zone: z, sheds: sheds.filter((s) => s.zone === z) })),
    };

    // Sectors
    const sectorDist = sectors
      .map((s) => ({ id: s.slug, name: s.name.en.split(" and ")[0].replace("Building", "Construction"), value: tenants.filter((t) => t.sector === s.slug).length }))
      .filter((d) => d.value > 0);

    // Marketplace
    const market = {
      published: db.products.filter((p) => p.status === "approved").length,
      pending: db.products.filter((p) => p.status === "pending").length,
      inquiries: kind(db.cases, "product-inquiry").length,
      connections: kind(db.cases, "connection").length,
    };

    // Employment
    const employment = employmentByTenant.map((e, i) => ({ company: e.company, sector: getSector(tenants[i].sector)?.name.en.split(" and ")[0] ?? "", employees: e.employees }));
    const employmentTotal = employment.reduce((s, e) => s + e.employees, 0);

    // Helpdesk performance
    const closedTickets = tickets.filter(isClosed);
    const slaMet = closedTickets.filter((c) => slaState(c) === "met").length;
    const avgHours = closedTickets.length ? closedTickets.reduce((s, c) => s + (new Date(c.updatedAt).getTime() - at(c)) / 3600000, 0) / closedTickets.length : 0;

    // Department performance (executive)
    const deptRows = Array.from(new Set(Object.values(caseKinds).map((k) => k.department))).map((d) => {
      const rows = db.cases.filter((c) => c.department === d && c.status !== "draft" && at(c) >= since);
      const closed = rows.filter(isClosed);
      const met = closed.filter((c) => slaState(c) === "met").length;
      return { department: d, received: rows.length, open: rows.length - closed.length, closed: closed.length, breached: rows.filter((c) => slaState(c) === "breached").length, slaPct: closed.length ? Math.round((met / closed.length) * 100) : null };
    });

    // Finance
    const receivable = billingRows.filter((r) => r.status === "unpaid");
    const finance = {
      outstanding: receivable.reduce((s, r) => s + r.amount, 0),
      unpaid: receivable.length,
      overdue: billingRows.filter((r) => isOverdue(r, TODAY)),
      collected: billingRows.filter((r) => r.status === "paid").reduce((s, r) => s + r.amount, 0),
    };

    // CMS
    const content = db.content;
    const cms = {
      draft: content.filter((c) => c.status === "draft").length,
      review: content.filter((c) => c.status === "in-review"),
      approved: content.filter((c) => c.status === "approved").length,
      published: content.filter((c) => c.status === "published").length,
      amCoverage: content.filter((c) => c.status === "published" && c.locales.am).length,
    };

    // Infrastructure
    const infra = {
      items: utilityStatus,
      issues: utilityStatus.filter((u) => u.status !== "operational"),
      operational: utilityStatus.filter((u) => u.status === "operational").length,
    };

    return {
      db,
      now,
      scope: scopeFor(role),
      visible,
      all,
      prev,
      inquiries,
      apps,
      investors,
      tenantReqs,
      complaints,
      tickets,
      leave,
      profileQ,
      trend,
      appStatus,
      complaintStatus,
      reqByType,
      occupancy,
      sectorDist,
      market,
      employment,
      employmentTotal,
      helpdesk: { closed: closedTickets.length, slaMet, avgHours, open: tickets.filter((c) => !isClosed(c)) },
      deptRows,
      finance,
      cms,
      infra,
      prevCount: (k: CaseRecord["kind"]) => kind(prev, k).length,
    };
  }, [db, role, period, dept]);
}

export type Dash = NonNullable<ReturnType<typeof useDashboard>>;
