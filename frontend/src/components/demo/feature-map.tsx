"use client";

import { useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { roleLabels, userForRole, type Role } from "@/lib/auth/roles";
import { signInAs } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

type F = [label: string, href: string];
interface Area {
  id: string;
  title: string;
  brief: string;
  role?: Role;
  features: F[];
}

/** Every feature in the platform, grouped as in the brief. Clicking signs in as the right role. */
export const areas: Area[] = [
  {
    id: "public",
    title: "Public website",
    brief: "Ten menus, bilingual, open to everyone",
    features: [
      ["Homepage", "/"],
      ["About the park", "/about"],
      ["Location and accessibility", "/about/location"],
      ["Investment opportunities", "/investment"],
      ["Available factory sheds", "/investment/sheds"],
      ["Investment inquiry form", "/investment/inquiry"],
      ["Track an application", "/track"],
      ["Infrastructure", "/infrastructure"],
      ["Interactive park layout", "/infrastructure/layout"],
      ["Industrial sectors", "/sectors"],
      ["Investor & tenant services", "/services"],
      ["Tenant directory", "/tenants"],
      ["Products & marketplace", "/marketplace"],
      ["News & media", "/media"],
      ["Tenders & procurement", "/media/tenders"],
      ["Downloads", "/media/downloads"],
      ["Contact us", "/contact"],
      ["Site search", "/search?q=shed"],
    ],
  },
  {
    id: "auth",
    title: "Accounts & security",
    brief: "Registration, sign-in, recovery, MFA",
    features: [
      ["Sign in (all demo accounts)", "/login"],
      ["Register — investor, tenant, supplier, buyer", "/register"],
      ["Forgot password", "/forgot-password"],
      ["Reset password", "/reset-password"],
      ["Two-step verification", "/mfa?uid=u-admin"],
    ],
  },
  {
    id: "investor",
    title: "A · Investor Portal",
    brief: "Registration, inquiries, applications, tracking",
    role: "investor",
    features: [
      ["Overview & action required", "/portal/investor"],
      ["Investment inquiries", "/portal/investor/inquiries"],
      ["New inquiry", "/portal/investor/inquiries/new"],
      ["Applications & status tracking", "/portal/investor/applications"],
      ["Application wizard + document upload", "/portal/investor/applications/new"],
      ["Application history", "/portal/investor/history"],
      ["Service requests", "/portal/investor/requests"],
      ["Messages with investment office", "/portal/investor/messages"],
      ["Notifications", "/portal/investor/notifications"],
      ["Profile & security", "/portal/investor/profile"],
    ],
  },
  {
    id: "tenant",
    title: "B · Tenant Portal",
    brief: "Facility, utilities, maintenance, billing",
    role: "tenant",
    features: [
      ["Overview", "/portal/tenant"],
      ["Factory & facility information", "/portal/tenant/facility"],
      ["Company profile (with approval)", "/portal/tenant/profile"],
      ["Utility service request", "/portal/tenant/requests/new?kind=utility-request"],
      ["Maintenance request", "/portal/tenant/requests/new?kind=maintenance-request"],
      ["Complaint", "/portal/tenant/requests/new?kind=complaint"],
      ["Request tracking", "/portal/tenant/requests"],
      ["Document submission", "/portal/tenant/documents"],
      ["Tenant announcements", "/portal/tenant/announcements"],
      ["Messages", "/portal/tenant/messages"],
      ["Billing & payments", "/portal/tenant/billing"],
    ],
  },
  {
    id: "employee",
    title: "C · Employee Portal",
    brief: "Internal — any staff account",
    role: "hr-officer",
    features: [
      ["Overview", "/portal/employee"],
      ["Internal announcements", "/portal/employee/announcements"],
      ["Employee directory", "/portal/employee/directory"],
      ["HR information", "/portal/employee/hr"],
      ["Leave requests & calendar", "/portal/employee/leave"],
      ["Internal documents", "/portal/employee/documents"],
      ["Staff messages", "/portal/employee/messages"],
      ["Administrative notices", "/portal/employee/notices"],
    ],
  },
  {
    id: "supplier",
    title: "D · B2B Marketplace",
    brief: "Manufacturers, suppliers, buyers",
    role: "supplier",
    features: [
      ["Supplier overview", "/portal/supplier"],
      ["My products", "/portal/supplier/products"],
      ["Product registration", "/portal/supplier/products/new"],
      ["Buyer inquiries", "/portal/supplier/inquiries"],
      ["Business connection requests", "/portal/supplier/connections"],
      ["Public product search", "/marketplace"],
      ["Supplier / buyer registration", "/register?type=supplier"],
    ],
  },
  {
    id: "helpdesk",
    title: "E · Helpdesk & Support",
    brief: "Tickets, routing, SLAs, reports",
    role: "support-officer",
    features: [
      ["Public: submit inquiry or complaint", "/helpdesk"],
      ["Public: track a ticket", "/track"],
      ["Ticket queue (list / board)", "/admin/helpdesk"],
      ["Service performance report", "/admin/helpdesk/reports"],
    ],
  },
  {
    id: "dashboard",
    title: "F · Management Dashboard",
    brief: "KPIs, charts, filters, exports",
    role: "executive",
    features: [
      ["Management dashboard", "/admin"],
      ["Reports & exports", "/admin/reports"],
      ["Factory sheds register", "/admin/sheds"],
      ["Infrastructure status", "/admin/infrastructure"],
    ],
  },
  {
    id: "backoffice",
    title: "Back office & workflows",
    brief: "Officer queues and approvals",
    role: "system-admin",
    features: [
      ["Investment applications queue", "/admin/investment?kind=investment-application"],
      ["Investment inquiries queue", "/admin/investment?kind=investment-inquiry"],
      ["Tenant service requests", "/admin/tenant-services"],
      ["Tenant profile approvals", "/admin/tenant-services?kind=profile-update"],
      ["Tenants", "/admin/tenants"],
      ["Product approvals", "/admin/marketplace"],
      ["Marketplace inquiries", "/admin/marketplace/inquiries"],
      ["Leave approvals", "/admin/hr"],
      ["Finance overview", "/admin/finance"],
    ],
  },
  {
    id: "cms",
    title: "CMS",
    brief: "Content, approval workflow, versions",
    role: "content-editor",
    features: [
      ["Content list & approval queue", "/admin/cms"],
      ["New content (6 languages)", "/admin/cms/new"],
      ["Edit with preview & versions", "/admin/cms/c-3"],
      ["Media library", "/admin/cms/media"],
      ["Menu builder", "/admin/cms/menus"],
    ],
  },
  {
    id: "admin",
    title: "Administration",
    brief: "Users, roles, audit",
    role: "system-admin",
    features: [
      ["User management", "/admin/users"],
      ["Roles & permissions matrix", "/admin/roles"],
      ["Audit log", "/admin/audit"],
    ],
  },
];

export function FeatureMap({ compact }: { compact?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const open = (href: string, role?: Role) =>
    start(async () => {
      if (role) await signInAs(userForRole(role).id, { role });
      router.push(href);
      router.refresh();
    });

  return (
    <div className={cn("grid gap-px border border-rule bg-rule", compact ? "lg:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3", pending && "opacity-60")}>
      {areas.map((a) => (
        <section key={a.id} className="bg-white p-6">
          <h2 className="font-serif text-[20px] font-semibold">{a.title}</h2>
          <p className="mt-1 text-[13px] text-muted">
            {a.brief}
            {a.role && <span className="block text-[12px] text-subtle">Opens as: {roleLabels[a.role]}</span>}
          </p>
          <ul className="mt-4 border-t border-rule">
            {a.features.map(([label, href]) => (
              <li key={href} className="border-b border-rule">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => open(href, href.startsWith("/admin") || href.startsWith("/portal") ? a.role : undefined)}
                  className="arrow-nudge flex w-full items-center justify-between gap-3 py-2 text-left text-[14px] hover:text-primary"
                >
                  {label}
                  <span aria-hidden className="arrow text-subtle">→</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
