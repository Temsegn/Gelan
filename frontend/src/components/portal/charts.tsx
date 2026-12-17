"use client";

import { useId, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";

/**
 * Categorical palette — validated (lightness band, chroma floor, CVD ΔE ≥ 12.8 adjacent, normal-vision ΔE ≥ 22).
 * Slot 2 (amber) is < 3:1 contrast on white, so every chart ships with a legend/direct values and a table view.
 * Assigned in fixed order, never cycled.
 */
export const SERIES = ["#1F7A55", "#C8891C", "#2F6FB0", "#C2562E", "#7A5BB5", "#2A9D8F"];
const INK = "#202823";
const MUTED = "#66706a";
const GRID = "#e8ece9";

const axis = { stroke: GRID, tick: { fill: MUTED, fontSize: 12 }, tickLine: false, axisLine: false } as const;

function Tip({ active, payload, label, unit }: { active?: boolean; payload?: { name: string; value: number; color?: string; payload?: { fill?: string } }[]; label?: string; unit?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-rule bg-white px-3 py-2 text-[12px] shadow-[var(--shadow-pop)]">
      {label && <p className="mb-1 font-medium text-ink">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-ink-soft">
          <span aria-hidden className="size-2 rounded-full" style={{ background: p.color ?? p.payload?.fill }} />
          {p.name}: <span className="font-medium text-ink tabular">{p.value.toLocaleString()}{unit ?? ""}</span>
        </p>
      ))}
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string; value?: string | number }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-ink-soft">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full" style={{ background: i.color }} />
          {i.label}
          {i.value !== undefined && <span className="font-medium text-ink tabular">{i.value}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Chart panel with a chart/table toggle (table view is the accessible alternative). */
export function ChartPanel({ title, sub, table, children, className, actions, id }: { title: string; sub?: React.ReactNode; table: { columns: string[]; rows: (string | number)[][] }; children: React.ReactNode; className?: string; actions?: React.ReactNode; id?: string }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <section id={id} className={cn("flex min-w-0 flex-col rounded-xl border border-rule bg-white shadow-[var(--shadow-card)]", className)}>
      <header className="flex items-start justify-between gap-3 px-5 pb-1 pt-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold leading-6 tracking-[-0.01em]">{title}</h2>
          {sub && <p className="text-[12px] leading-4 text-muted">{sub}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2 print:hidden">
          {actions}
          <div role="group" aria-label={`${title} view`} className="inline-flex rounded-lg bg-paper p-0.5 text-[12px]">
            {(["chart", "table"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("rounded-md px-2.5 py-0.5 capitalize transition-colors", view === v ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgb(16_24_20/0.12)]" : "text-muted hover:text-ink")}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </header>
      <div className="flex-1 px-5 pb-5 pt-3">
        {view === "chart" ? (
          children
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-rule text-[12px] text-muted">
                {table.columns.map((c, i) => (
                  <th key={c} scope="col" className={cn("py-1.5 font-medium", i > 0 && "text-right")}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="num">
              {table.rows.map((r, i) => (
                <tr key={i} className="border-b border-rule last:border-0">
                  {r.map((cell, j) => (
                    <td key={j} className={cn("py-1.5", j > 0 && "text-right")}>{typeof cell === "number" ? cell.toLocaleString() : cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

/** Two or three series over time as soft areas, shared crosshair tooltip, legend above. */
export function MultiLine({ data, series, height = 240 }: { data: Record<string, string | number>[]; series: { key: string; label: string; color: string }[]; height?: number }) {
  const uid = useId().replace(/:/g, "");
  return (
    <div>
      <Legend items={series.map((s) => ({ label: s.label, color: s.color, value: data.reduce((n, d) => n + Number(d[s.key] ?? 0), 0) }))} />
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 14, right: 8, bottom: 0, left: -22 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`g-${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.24} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 4" />
          <XAxis dataKey="name" {...axis} interval="preserveStartEnd" minTickGap={18} dy={6} />
          <YAxis {...axis} allowDecimals={false} width={44} />
          <Tooltip cursor={{ stroke: MUTED, strokeDasharray: "3 3" }} content={<Tip />} />
          {series.map((s) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2.25} fill={`url(#g-${uid}-${s.key})`} dot={false} activeDot={{ r: 4.5, stroke: "#fff", strokeWidth: 2 }} isAnimationActive animationDuration={700} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Frame for a series that has no source yet — shows the axis it will fill, never invented values. */
export function NotIntegrated({ months, unit, source }: { months: string[]; unit: string; source: string }) {
  return (
    <div className="relative">
      <svg viewBox="0 0 300 120" className="h-[150px] w-full" aria-hidden preserveAspectRatio="none">
        {[20, 50, 80].map((y) => (
          <line key={y} x1="0" x2="300" y1={y} y2={y} stroke={GRID} strokeDasharray="3 4" />
        ))}
        <line x1="0" x2="300" y1="110" y2="110" stroke={GRID} />
      </svg>
      <div className="mt-1 flex justify-between px-1 text-[11.5px] text-muted">
        {months.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className="absolute inset-x-0 top-6 mx-auto w-fit max-w-[90%] rounded-lg border border-rule bg-white/95 px-3.5 py-2 text-center">
        <p className="text-[12.5px] font-medium">No {unit} data yet</p>
        <p className="text-[12px] text-muted">Appears when {source} is integrated.</p>
      </div>
    </div>
  );
}

/** Single-series horizontal bars — magnitude by category, values labelled. */
export function HBar({ data, color = SERIES[0], unit }: { data: { name: string; value: number }[]; color?: string; unit?: string }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(140, data.length * 32)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 64, bottom: 0, left: 0 }} barCategoryGap={8}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" {...axis} width={150} tick={{ fill: INK, fontSize: 12.5 }} />
        <Tooltip cursor={{ fill: "transparent" }} content={<Tip unit={unit} />} />
        <Bar dataKey="value" name="Count" fill={color} radius={999} background={{ fill: "#eef2f0", radius: 999 }} barSize={10} minPointSize={0} label={{ position: "right", fill: INK, fontSize: 12, formatter: (v: unknown) => Number(v).toLocaleString() }} isAnimationActive animationDuration={450} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Vertical stacked bars (≤ 3 series) with a legend. */
export function StackedBars({ data, keys, height = 240 }: { data: Record<string, string | number>[]; keys: { key: string; label: string; color: string }[]; height?: number }) {
  return (
    <div>
      <Legend items={keys.map((k) => ({ label: k.label, color: k.color }))} />
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -16 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="name" {...axis} />
          <YAxis {...axis} allowDecimals={false} />
          <Tooltip cursor={{ fill: "#f2f5f3" }} content={<Tip />} />
          {keys.map((k, i) => (
            <Bar key={k.key} dataKey={k.key} name={k.label} stackId="s" fill={k.color} stroke="#fff" strokeWidth={2} radius={i === keys.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Single-series soft area over time with crosshair tooltip. */
export function TrendLine({ data, dataKey, label, color = SERIES[0], height = 220, unit }: { data: Record<string, string | number>[]; dataKey: string; label: string; color?: string; height?: number; unit?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
        <defs>
          <linearGradient id={`t-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.24} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 4" />
        <XAxis dataKey="name" {...axis} dy={6} />
        <YAxis {...axis} allowDecimals={false} tickFormatter={(v: number) => new Intl.NumberFormat("en", { notation: "compact" }).format(v)} />
        <Tooltip cursor={{ stroke: MUTED, strokeDasharray: "3 3" }} content={<Tip unit={unit} />} />
        <Area type="monotone" dataKey={dataKey} name={label} stroke={color} strokeWidth={2.25} fill={`url(#t-${uid})`} dot={false} activeDot={{ r: 4.5, stroke: "#fff", strokeWidth: 2 }} isAnimationActive animationDuration={700} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Donut for part-to-whole with ≤ 6 categories, legend carries values. */
export function Donut({ data, centerLabel, centerValue }: { data: { name: string; value: number }[]; centerLabel: string; centerValue: string | number }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[200px_1fr]">
      <div className="relative h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={64} outerRadius={88} paddingAngle={2} cornerRadius={4} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
              {data.map((_, i) => (
                <Cell key={i} fill={SERIES[i % SERIES.length]} />
              ))}
            </Pie>
            <Tooltip content={<Tip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <span>
            <span className="num block text-[26px] font-semibold leading-none tracking-[-0.02em]">{centerValue}</span>
            <span className="mt-1 block text-[12px] text-muted">{centerLabel}</span>
          </span>
        </div>
      </div>
      <ul className="space-y-2 text-[13px]">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between gap-3 border-b border-rule pb-2 last:border-0">
            <span className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: SERIES[i % SERIES.length] }} />
              {d.name}
            </span>
            <span className="tabular text-ink">
              {d.value} <span className="text-subtle">({total ? Math.round((d.value / total) * 100) : 0}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Proportion meter (e.g. occupancy) — a stat with a single bar, no chart needed. */
export function Meter({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="num text-[34px] font-semibold leading-none">{pct}%</p>
        <p className="text-[13px] text-muted tabular">
          {value} of {total} {label}
        </p>
      </div>
      <div className="mt-4 flex h-2.5 gap-0.5" role="img" aria-label={`${pct}% ${label}`}>
        <div className="rounded-l-[4px] bg-[#1F7A55]" style={{ width: `${pct}%` }} />
        <div className="flex-1 rounded-r-[4px] bg-[#dde7d8]" />
      </div>
    </div>
  );
}
