"use client";

import { AlertOctagon, AlertTriangle, ArrowRight, ArrowUpRight, CheckCircle2, CircleDot, Inbox, Info, Printer, Download } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "@/i18n/navigation";
import { SlaTag } from "@/components/portal/cases";
import { Btn, DataTable, Empty, fmtAgo, Panel, Status } from "@/components/portal/ui";
import { caseKinds, statusLabel, type CaseRecord } from "@/lib/cases";
import { caseHref } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import type { Shed } from "@/types";
import { DEPARTMENTS, PERIODS, type PeriodId } from "./use-dashboard";

/* Status fills — reserved for states, never reused as series colours. */
export const STATE = {
  good: "#2f8f5b",
  warn: "#d39b2a",
  bad: "#c4422f",
  info: "#3b78c3",
  idle: "#b9c1bc",
} as const;

/* ───────────── header ───────────── */

export function DashHeader({
  title,
  subtitle,
  period,
  onPeriod,
  dept,
  onDept,
  deptLocked,
  onExport,
  canExport,
}: {
  title: string;
  subtitle: React.ReactNode;
  period: PeriodId;
  onPeriod: (p: PeriodId) => void;
  dept?: string;
  onDept?: (d: string) => void;
  deptLocked?: string | null;
  onExport?: () => void;
  canExport?: boolean;
}) {
  const sel = "h-8 rounded-[4px] border border-rule-strong bg-white pl-2.5 pr-7 text-[13px] outline-none focus:border-primary";
  return (
    <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0">
        <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.018em] md:text-[24px]">{title}</h1>
        <p className="mt-1 text-[13.5px] text-muted">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <label className="flex items-center gap-1.5">
          <span className="sr-only">Reporting period</span>
          <select value={period} onChange={(e) => onPeriod(e.target.value as PeriodId)} className={sel}>
            {PERIODS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        {onDept && (
          <label>
            <span className="sr-only">Department</span>
            <select value={deptLocked ?? dept} disabled={!!deptLocked} onChange={(e) => onDept(e.target.value)} className={cn(sel, deptLocked && "bg-paper text-muted")} title={deptLocked ? "Your role is limited to this department" : undefined}>
              {(deptLocked ? [deptLocked] : DEPARTMENTS).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
        )}
        {onExport && canExport && (
          <Btn size="sm" variant="outline" onClick={onExport}>
            <Download className="size-3.5" /> Export CSV
          </Btn>
        )}
        <Btn size="sm" variant="outline" onClick={() => window.print()}>
          <Printer className="size-3.5" /> Print / PDF
        </Btn>
      </div>
    </div>
  );
}

/* ───────────── KPI band — one ruled strip, cells differ by what they carry ───────────── */

export interface Metric {
  label: string;
  value: React.ReactNode;
  context?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href?: string;
  /** Only when a previous period actually has data. */
  delta?: { now: number; prev: number };
  visual?: React.ReactNode;
  tone?: "warn" | "bad";
}

export function KpiBand({ items, lead }: { items: Metric[]; lead?: boolean }) {
  return (
    <div className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-[6px] border border-rule bg-rule md:grid-cols-3", items.length >= 6 ? "2xl:grid-cols-6" : items.length === 5 ? "xl:grid-cols-5" : "xl:grid-cols-4")}>
      {items.map((m, i) => (
        <MetricCell key={m.label} m={m} emphasis={lead && i === 0} />
      ))}
    </div>
  );
}

function MetricCell({ m, emphasis }: { m: Metric; emphasis?: boolean }) {
  const Icon = m.icon;
  const d = m.delta && m.delta.prev > 0 ? m.delta.now - m.delta.prev : null;
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="flex min-w-0 items-center gap-1.5 text-[12.5px] font-medium text-muted">
          {Icon && <Icon className="size-3.5 shrink-0 text-subtle" strokeWidth={1.75} />}
          <span className="truncate">{m.label}</span>
        </p>
        {m.href && <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-subtle opacity-0 transition-opacity group-hover:opacity-100" />}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={cn("num font-semibold leading-none tracking-[-0.025em]", emphasis ? "text-[32px]" : "text-[28px]", m.tone === "bad" && "text-danger", m.tone === "warn" && "text-warning")}>{m.value}</span>
        {d !== null && (
          <span className={cn("num text-[12px] font-medium", d > 0 ? "text-success" : d < 0 ? "text-danger" : "text-muted")} title={`Previous period: ${m.delta!.prev}`}>
            {d > 0 ? "▲" : d < 0 ? "▼" : "●"} {Math.abs(d)} vs prev.
          </span>
        )}
      </div>
      {m.visual && <div className="mt-2.5">{m.visual}</div>}
      {m.context && <p className="mt-2 text-[12.5px] leading-snug text-muted">{m.context}</p>}
    </>
  );
  const cls = "group relative block min-w-0 bg-white px-4 py-3.5 md:px-5 md:py-4";
  return m.href ? (
    <Link href={m.href} className={cn(cls, "transition-colors hover:bg-[#fbfcfb]")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** Small inline segmented bar used inside metrics. */
export function MiniBar({ parts, label }: { parts: { value: number; color: string; label: string }[]; label: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  return (
    <div className="flex h-1.5 w-full gap-[2px] overflow-hidden rounded-full" role="img" aria-label={label}>
      {parts
        .filter((p) => p.value > 0)
        .map((p) => (
          <span key={p.label} title={`${p.label}: ${p.value}`} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} />
        ))}
    </div>
  );
}

/* ───────────── attention ───────────── */

export interface Attention {
  tone: "bad" | "warn" | "info";
  text: React.ReactNode;
  href?: string;
  action?: string;
}

export function AttentionList({ items, title = "Needs attention" }: { items: Attention[]; title?: string }) {
  if (items.length === 0)
    return (
      <div className="flex items-center gap-2 rounded-[6px] border border-rule bg-white px-4 py-2.5 text-[13px] text-muted">
        <CheckCircle2 className="size-4 text-success" /> Nothing needs attention right now.
      </div>
    );
  return (
    <section aria-label={title} className="overflow-hidden rounded-[6px] border border-rule bg-white">
      <ul className="divide-y divide-rule">
        {items.map((it, i) => {
          const Icon = it.tone === "bad" ? AlertOctagon : it.tone === "warn" ? AlertTriangle : Info;
          return (
            <li key={i} className="relative flex items-center gap-3 px-4 py-2.5 text-[13.5px]">
              <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px]", it.tone === "bad" ? "bg-danger" : it.tone === "warn" ? "bg-[#d39b2a]" : "bg-info")} />
              <Icon className={cn("size-4 shrink-0", it.tone === "bad" ? "text-danger" : it.tone === "warn" ? "text-warning" : "text-info")} strokeWidth={1.75} />
              <span className="sr-only">{it.tone === "bad" ? "Critical:" : it.tone === "warn" ? "Warning:" : "Info:"}</span>
              <span className="min-w-0 flex-1">{it.text}</span>
              {it.href && (
                <Link href={it.href} className="shrink-0 text-[12.5px] font-medium text-primary hover:underline">
                  {it.action ?? "Review"} →
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────────── shed occupancy — unit chart, one cell per shed ───────────── */

const shedFill = (s: Shed["status"], zone: string) => ({ occupied: "#176b52", reserved: "#d39b2a", available: "#ffffff", "under-construction": `url(#hatch-${zone})` })[s];

export function OccupancyUnits({ occ }: { occ: { operational: number; occupied: number; reserved: number; available: number; construction: number; pct: number; zones: { zone: string; sheds: Shed[] }[] } }) {
  const reduce = useReducedMotion();
  const legend = [
    { k: "Occupied", v: occ.occupied, sw: "bg-[#176b52]" },
    { k: "Reserved", v: occ.reserved, sw: "bg-[#d39b2a]" },
    { k: "Available", v: occ.available, sw: "border border-[#176b52] bg-white" },
  ];
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="num text-[34px] font-semibold leading-none tracking-[-0.03em]">{occ.pct}%</p>
          <p className="mt-1.5 text-[12.5px] text-muted">
            <span className="num font-medium text-ink">{occ.occupied}</span> of <span className="num">{occ.operational}</span> operational sheds occupied
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]">
          {legend.map((l) => (
            <li key={l.k} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2.5 rounded-[2px]", l.sw)} />
              {l.k} <span className="num font-medium">{l.v}</span>
            </li>
          ))}
          <li className="flex items-center gap-1.5 text-muted">
            <span aria-hidden className="size-2.5 rounded-[2px] border border-[#b9c1bc] bg-[repeating-linear-gradient(45deg,#b9c1bc_0_1px,transparent_1px_3px)]" />
            Under construction <span className="num font-medium">{occ.construction}</span>
          </li>
        </ul>
      </div>
      <div className="mt-5 space-y-3">
        {occ.zones.map((z) => {
          const op = z.sheds.filter((s) => s.status !== "under-construction");
          const occd = op.filter((s) => s.status === "occupied").length;
          return (
            <div key={z.zone} className="grid grid-cols-[86px_1fr_auto] items-center gap-3">
              <p className="text-[12.5px] font-medium">{z.zone} Zone</p>
              <svg viewBox={`0 0 ${z.sheds.length * 26} 24`} className="h-6 w-full max-w-[340px]" role="img" aria-label={`${z.zone} zone: ${occd} of ${op.length} operational sheds occupied`}>
                <defs>
                  <pattern id={`hatch-${z.zone}`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="4" height="4" fill="#f2f4f2" />
                    <line x1="0" y1="0" x2="0" y2="4" stroke="#b9c1bc" strokeWidth="1.5" />
                  </pattern>
                </defs>
                {z.sheds.map((s, i) => (
                  <motion.rect
                    key={s.code}
                    x={i * 26 + 1}
                    y={1}
                    width={23}
                    height={22}
                    rx={3}
                    fill={shedFill(s.status, z.zone)}
                    stroke={s.status === "available" ? "#176b52" : s.status === "under-construction" ? "#b9c1bc" : "none"}
                    strokeWidth={1}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.025, duration: 0.2 }}
                  >
                    <title>{`${s.code} · ${statusLabel(s.status)} · ${s.areaSqm.toLocaleString()} m²`}</title>
                  </motion.rect>
                ))}
              </svg>
              <p className="num text-right text-[12.5px] text-muted">
                {occd}/{op.length}
              </p>
            </div>
          );
        })}
      </div>
      <p className="mt-4 border-t border-rule pt-3 text-[12px] text-muted">
        {occ.construction} sheds under construction are excluded from the {occ.operational} operational sheds. Hover a cell for the shed code.
      </p>
    </div>
  );
}

/* ───────────── proportional breakdown (sector, part-to-whole) ───────────── */

export const SERIES_ORDER = ["#1F7A55", "#C8891C", "#2F6FB0", "#C2562E", "#7A5BB5", "#2A9D8F"];

export function Breakdown({ data, unit = "tenants" }: { data: { name: string; value: number }[]; unit?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-[3px]" role="img" aria-label={data.map((d) => `${d.name} ${d.value}`).join(", ")}>
        {data.map((d, i) => (
          <motion.span key={d.name} initial={reduce ? false : { width: 0 }} animate={{ width: `${(d.value / total) * 100}%` }} transition={{ duration: 0.5, delay: i * 0.05 }} style={{ background: SERIES_ORDER[i] }} title={`${d.name}: ${d.value}`} />
        ))}
      </div>
      <table className="mt-4 w-full text-[13px]">
        <thead className="sr-only">
          <tr>
            <th>Category</th>
            <th>{unit}</th>
            <th>Share</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={d.name} className="border-b border-rule last:border-0">
              <td className="py-2">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ background: SERIES_ORDER[i] }} />
                  {d.name}
                </span>
              </td>
              <td className="num w-12 py-2 text-right font-medium">{d.value}</td>
              <td className="num w-14 py-2 text-right text-muted">{total ? Math.round((d.value / total) * 100) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────────── status pipeline (states → semantic colours) ───────────── */

const stateOf = (s: string): keyof typeof STATE => {
  if (["resolved", "approved", "allocated", "closed", "responded", "met"].includes(s)) return "good";
  if (["rejected", "documents-requested", "breached"].includes(s)) return "bad";
  if (["received", "open", "submitted", "new"].includes(s)) return "info";
  return "warn";
};

export function Pipeline({ stages, total }: { stages: { id: string; name: string; value: number }[]; total: number }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-[3px] bg-paper" role="img" aria-label={stages.map((s) => `${s.name} ${s.value}`).join(", ")}>
        {stages
          .filter((s) => s.value > 0)
          .map((s, i) => (
            <motion.span key={s.id} initial={reduce ? false : { width: 0 }} animate={{ width: `${(s.value / (total || 1)) * 100}%` }} transition={{ duration: 0.45, delay: i * 0.05 }} style={{ background: STATE[stateOf(s.id)] }} title={`${s.name}: ${s.value}`} />
          ))}
      </div>
      <ol className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[5px] border border-rule bg-rule sm:grid-cols-3 lg:grid-cols-5">
        {stages.map((s) => (
          <li key={s.id} className="bg-white px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[12px] text-muted">
              <span aria-hidden className="size-2 rounded-full" style={{ background: STATE[stateOf(s.id)] }} />
              {s.name}
            </p>
            <p className="num mt-1 text-[20px] font-semibold leading-none">{s.value}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ───────────── infrastructure status ───────────── */

export function InfraTable({ items, compact }: { items: { system: string; status: string; note: string }[]; compact?: boolean }) {
  const icon = (s: string) => (s === "operational" ? <CheckCircle2 className="size-4 text-success" strokeWidth={1.75} /> : s === "degraded" ? <AlertTriangle className="size-4 text-warning" strokeWidth={1.75} /> : <AlertOctagon className="size-4 text-danger" strokeWidth={1.75} />);
  const tone = (s: string) => (s === "operational" ? "text-success" : s === "degraded" ? "text-warning" : "text-danger");
  const sorted = [...items].sort((a, b) => ["outage", "degraded", "operational"].indexOf(a.status) - ["outage", "degraded", "operational"].indexOf(b.status));
  const rows = compact ? sorted : items;
  return (
    <table className="w-full text-[13.5px]">
      <thead>
        <tr className="border-b border-rule text-left text-[12px] text-muted">
          <th scope="col" className="py-2 pl-5 font-medium">Service</th>
          {!compact && <th scope="col" className="hidden py-2 font-medium md:table-cell">Notes</th>}
          <th scope="col" className="py-2 font-medium">Status</th>
          <th scope="col" className="w-20 py-2 pr-5 text-right font-medium">
            <span className="sr-only">Action</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((u) => (
          <tr key={u.system} className={cn("relative border-b border-rule last:border-0", u.status === "outage" && "bg-danger/[0.035]")}>
            <td className="relative py-2.5 pl-5 pr-3">
              {u.status !== "operational" && <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px]", u.status === "outage" ? "bg-danger" : "bg-[#d39b2a]")} />}
              <span className="block font-medium">{u.system}</span>
              {u.note && <span className={cn("block text-[12.5px] text-muted", !compact && "md:hidden")}>{u.note}</span>}
            </td>
            {!compact && <td className="hidden py-2.5 pr-3 text-muted md:table-cell">{u.note || "—"}</td>}
            <td className="py-2.5">
              <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium", tone(u.status))}>
                {icon(u.status)} {statusLabel(u.status)}
              </span>
            </td>
            <td className="py-2.5 pr-5 text-right">
              <Link href={`/admin/infrastructure#${u.system.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="text-[12.5px] font-medium text-primary hover:underline">
                Details
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ───────────── figures grid (marketplace, content) ───────────── */

export function Figures({ items }: { items: { label: string; value: number | string; href?: string; tone?: "warn" }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[5px] border border-rule bg-rule">
      {items.map((it) => {
        const inner = (
          <>
            <dt className="text-[12px] text-muted">{it.label}</dt>
            <dd className={cn("num mt-1 text-[24px] font-semibold leading-none tracking-[-0.02em]", it.tone === "warn" && Number(it.value) > 0 && "text-warning")}>{it.value}</dd>
          </>
        );
        return it.href ? (
          <Link key={it.label} href={it.href} className="block bg-white px-4 py-3 hover:bg-[#fbfcfb]">
            {inner}
          </Link>
        ) : (
          <div key={it.label} className="bg-white px-4 py-3">
            {inner}
          </div>
        );
      })}
    </dl>
  );
}

/* ───────────── employment by tenant ───────────── */

export function EmploymentTable({ rows, total, canExport }: { rows: { company: string; sector: string; employees: number }[]; total: number; canExport: boolean }) {
  return (
    <DataTable
      rows={rows}
      getRowId={(r) => r.company}
      pageSize={10}
      exportName="employment-by-tenant"
      canExport={canExport}
      searchPlaceholder="Search company or sector"
      defaultSort={{ key: "e", dir: -1 }}
      columns={[
        { key: "c", header: "Company", cell: (r) => <span className="font-medium">{r.company}</span>, value: (r) => r.company, sortable: true },
        { key: "s", header: "Industrial sector", cell: (r) => <span className="text-muted">{r.sector}</span>, value: (r) => r.sector, sortable: true },
        { key: "e", header: "Employees", align: "right", cell: (r) => r.employees.toLocaleString(), value: (r) => r.employees, sortable: true },
      ]}
      footer={
        <tr className="border-t border-rule bg-[#fafbfa] font-semibold">
          <td className="px-4 py-2.5">Total employment</td>
          <td />
          <td className="num px-4 py-2.5 text-right">{total.toLocaleString()}</td>
        </tr>
      }
    />
  );
}

/* ───────────── case queues ───────────── */

export function QueueList({ cases, empty = "Nothing in this queue.", showKind, limit = 6, moreHref }: { cases: CaseRecord[]; empty?: string; showKind?: boolean; limit?: number; moreHref?: string }) {
  if (cases.length === 0) return <Empty compact icon={Inbox} title={empty} />;
  return (
    <div>
      <ul className="divide-y divide-rule">
        {cases.slice(0, limit).map((c) => (
          <li key={c.ref}>
            <Link href={caseHref(c, "staff")} className="group grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-0.5 px-5 py-2.5 hover:bg-[#f7f9f8]">
              <span className="min-w-0">
                <span className="block truncate text-[13.5px] font-medium group-hover:text-primary">{c.title}</span>
                <span className="num block truncate text-[12px] text-muted">
                  {c.ref}
                  {showKind && ` · ${caseKinds[c.kind].label}`}
                  {c.ownerOrg && ` · ${c.ownerOrg}`}
                </span>
              </span>
              <span className="flex flex-col items-end gap-0.5">
                <Status s={c.status} />
                <SlaTag c={c} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {moreHref && cases.length > limit && (
        <Link href={moreHref} className="flex items-center justify-center gap-1 border-t border-rule py-2 text-[12.5px] font-medium text-primary hover:bg-[#f7f9f8]">
          View all {cases.length} <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

export function AssignedToMe({ cases }: { cases: CaseRecord[] }) {
  return (
    <Panel title="Assigned to me" sub={cases.length ? `${cases.length} open ${cases.length === 1 ? "item" : "items"}` : undefined} bodyClass="p-0">
      {cases.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-5 text-[13.5px] text-muted">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper">
            <CircleDot className="size-4 text-subtle" strokeWidth={1.75} />
          </span>
          Nothing is assigned to you right now.
        </div>
      ) : (
        <QueueList cases={cases} showKind limit={8} />
      )}
    </Panel>
  );
}

/* ───────────── activity feed ───────────── */

export function ActivityFeed({ entries }: { entries: { id: string; at: string; actor: string; action: string; entity: string; detail: string }[] }) {
  return (
    <ol className="divide-y divide-rule">
      {entries.map((a) => (
        <li key={a.id} className="grid grid-cols-[1fr_auto] gap-3 px-5 py-2.5">
          <span className="min-w-0">
            <span className="block truncate text-[13px]">
              <span className="font-medium">{a.actor}</span> <span className="text-muted">·</span> <code className="rounded-[3px] bg-paper px-1 font-mono text-[11.5px]">{a.action}</code>
            </span>
            <span className="block truncate text-[12px] text-muted">{a.detail}</span>
          </span>
          <span className="whitespace-nowrap text-[12px] text-subtle">{fmtAgo(a.at)}</span>
        </li>
      ))}
    </ol>
  );
}

export const PanelLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="text-[12.5px] font-medium text-primary hover:underline">
    {children}
  </Link>
);
