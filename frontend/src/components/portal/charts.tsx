"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";

/**
 * Categorical palette — validated (lightness band, chroma floor, CVD ΔE ≥ 12.8 adjacent, normal-vision ΔE ≥ 22).
 * Slot 2 (amber) is < 3:1 contrast on white, so every chart ships with a legend/direct values and a table view.
 * Assigned in fixed order, never cycled.
 */
export const SERIES = ["#1F7A55", "#C8891C", "#2F6FB0", "#C2562E", "#7A5BB5", "#2A9D8F"];
const INK = "#0f2118";
const MUTED = "#5b636b";
const GRID = "#dde7d8";

const axis = { stroke: GRID, tick: { fill: MUTED, fontSize: 12 }, tickLine: false, axisLine: false } as const;

function Tip({ active, payload, label, unit }: { active?: boolean; payload?: { name: string; value: number; color?: string; payload?: { fill?: string } }[]; label?: string; unit?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-rule bg-white px-3 py-2 text-[12px] shadow-float">
      {label && <p className="mb-1 font-medium text-ink">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-ink-soft">
          <span aria-hidden className="size-2" style={{ background: p.color ?? p.payload?.fill }} />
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
          <span aria-hidden className="size-2.5" style={{ background: i.color }} />
          {i.label}
          {i.value !== undefined && <span className="font-medium text-ink tabular">{i.value}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Chart panel with a chart/table toggle (table view is the accessible alternative). */
export function ChartPanel({ title, sub, table, children, className }: { title: string; sub?: string; table: { columns: string[]; rows: (string | number)[][] }; children: React.ReactNode; className?: string }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <section className={cn("border border-rule bg-white", className)}>
      <header className="flex items-start justify-between gap-4 border-b border-rule px-5 py-3.5">
        <div>
          <h2 className="font-sans text-[14px] font-semibold tracking-normal">{title}</h2>
          {sub && <p className="text-[12px] text-muted">{sub}</p>}
        </div>
        <div role="group" aria-label="View" className="flex border border-rule text-[12px]">
          {(["chart", "table"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("px-2.5 py-1 capitalize", view === v ? "bg-ink text-white" : "text-muted hover:text-ink")}>
              {v}
            </button>
          ))}
        </div>
      </header>
      <div className="p-5">
        {view === "chart" ? (
          children
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-rule text-[11px] uppercase tracking-[0.08em] text-subtle">
                {table.columns.map((c, i) => (
                  <th key={c} scope="col" className={cn("py-2 font-medium", i > 0 && "text-right")}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular">
              {table.rows.map((r, i) => (
                <tr key={i} className="border-b border-rule last:border-0">
                  {r.map((cell, j) => (
                    <td key={j} className={cn("py-2", j > 0 && "text-right")}>{typeof cell === "number" ? cell.toLocaleString() : cell}</td>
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

/** Single-series horizontal bars — magnitude by category, values labelled. */
export function HBar({ data, color = SERIES[0], unit }: { data: { name: string; value: number }[]; color?: string; unit?: string }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 36)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }} barCategoryGap={8}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" {...axis} allowDecimals={false} />
        <YAxis type="category" dataKey="name" {...axis} width={150} tick={{ fill: INK, fontSize: 12 }} />
        <Tooltip cursor={{ fill: "#f3f9ef" }} content={<Tip unit={unit} />} />
        <Bar dataKey="value" name="Count" fill={color} radius={[0, 4, 4, 0]} label={{ position: "right", fill: INK, fontSize: 12 }} isAnimationActive={false} />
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
          <Tooltip cursor={{ fill: "#f3f9ef" }} content={<Tip />} />
          {keys.map((k, i) => (
            <Bar key={k.key} dataKey={k.key} name={k.label} stackId="s" fill={k.color} stroke="#fff" strokeWidth={2} radius={i === keys.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Single-series line over time with crosshair tooltip. */
export function TrendLine({ data, dataKey, label, color = SERIES[0], height = 220, unit }: { data: Record<string, string | number>[]; dataKey: string; label: string; color?: string; height?: number; unit?: string }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="name" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip cursor={{ stroke: MUTED, strokeDasharray: "3 3" }} content={<Tip unit={unit} />} />
        <Line type="monotone" dataKey={dataKey} name={label} stroke={color} strokeWidth={2} dot={{ r: 4, fill: color, stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
      </LineChart>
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
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={1} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
              {data.map((_, i) => (
                <Cell key={i} fill={SERIES[i % SERIES.length]} />
              ))}
            </Pie>
            <Tooltip content={<Tip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <span>
            <span className="block font-serif text-[26px] font-semibold tabular">{centerValue}</span>
            <span className="text-[11px] uppercase tracking-[0.1em] text-subtle">{centerLabel}</span>
          </span>
        </div>
      </div>
      <ul className="space-y-2 text-[13px]">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between gap-3 border-b border-rule pb-2 last:border-0">
            <span className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 shrink-0" style={{ background: SERIES[i % SERIES.length] }} />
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
        <p className="font-serif text-[40px] font-semibold leading-none tabular">{pct}%</p>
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
