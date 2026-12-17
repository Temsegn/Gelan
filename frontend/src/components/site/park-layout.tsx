"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { StatusChip } from "@/components/shared/status-chip";
import { shedLabel, shedTone } from "@/components/site/shed-explorer";
import { cn } from "@/lib/utils";
import type { Shed, ShedStatus } from "@/types";

const fill: Record<ShedStatus, string> = {
  available: "#1F7A55",
  reserved: "#C8891C",
  occupied: "#9aa0a6",
  "under-construction": "url(#hatch)",
};

const facilities = [
  { id: "gate", label: "Main gate & security", x: 20, y: 268, w: 70, h: 44, href: "/infrastructure/security" },
  { id: "admin", label: "Administration & one-stop centre", x: 110, y: 250, w: 120, h: 80, href: "/infrastructure/common-facilities" },
  { id: "sub", label: "Substation", x: 850, y: 40, w: 90, h: 70, href: "/infrastructure/power" },
  { id: "water", label: "Water reservoir", x: 850, y: 470, w: 90, h: 70, href: "/infrastructure/water" },
  { id: "etp", label: "Wastewater treatment", x: 850, y: 300, w: 90, h: 90, href: "/infrastructure/wastewater" },
];

/** Schematic site plan — not to scale; replace with surveyed master plan. */
export function ParkLayout({ sheds, tenantNames }: { sheds: Shed[]; tenantNames: Record<string, string> }) {
  const [sel, setSel] = useState<Shed | null>(sheds.find((s) => s.status === "available") ?? null);
  const [show, setShow] = useState<Record<ShedStatus, boolean>>({ available: true, reserved: true, occupied: true, "under-construction": true });

  const pos = (s: Shed, i: number) => {
    const north = s.zone === "North";
    const idx = north ? i : i - 12;
    const col = idx % 6;
    const row = Math.floor(idx / 6);
    const w = s.areaSqm >= 5000 ? 96 : s.areaSqm >= 2000 ? 82 : 64;
    return { x: 260 + col * 98 + (96 - w) / 2, y: (north ? 40 : 360) + row * 92, w, h: 70 };
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-ink pb-4">
          {(Object.keys(show) as ShedStatus[]).map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-[13px]">
              <input type="checkbox" checked={show[k]} onChange={() => setShow({ ...show, [k]: !show[k] })} className="accent-[var(--color-primary)]" />
              <svg aria-hidden width="14" height="14"><rect width="14" height="14" fill={k === "under-construction" ? "#fff" : fill[k]} stroke={k === "under-construction" ? "#2F6FB0" : "none"} strokeDasharray={k === "under-construction" ? "3 2" : undefined} /></svg>
              {shedLabel[k]} <span className="text-muted tabular">({sheds.filter((s) => s.status === k).length})</span>
            </label>
          ))}
        </div>
        <div className="mt-4 overflow-x-auto border border-rule bg-[#f7fbf4]">
          <svg viewBox="0 0 960 580" className="block w-full min-w-[720px]" role="group" aria-label="Park layout: select a shed for details">
            <defs>
              <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#fff" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="#2F6FB0" strokeWidth="1.5" />
              </pattern>
            </defs>
            {/* boundary + roads */}
            <rect x="8" y="8" width="944" height="564" fill="none" stroke="#0f2118" strokeDasharray="6 4" />
            <rect x="8" y="275" width="944" height="30" fill="#dde7d8" />
            <rect x="240" y="8" width="14" height="564" fill="#dde7d8" />
            <rect x="830" y="8" width="14" height="564" fill="#dde7d8" />
            <text x="560" y="294" textAnchor="middle" fontSize="11" fill="#5b6168" letterSpacing="2">MAIN SPINE ROAD</text>
            <text x="250" y="28" fontSize="12" fill="#0f2118" fontWeight="600" letterSpacing="1.5" dx="12">NORTH ZONE</text>
            <text x="250" y="348" fontSize="12" fill="#0f2118" fontWeight="600" letterSpacing="1.5" dx="12">SOUTH ZONE</text>
            <text x="0" y="0" fontSize="11" fill="#5b6168" transform="translate(20 245) rotate(-90)">← Addis–Adama</text>

            {facilities.map((f) => (
              <Link key={f.id} href={f.href} aria-label={f.label}>
                <g className="cursor-pointer [&:hover_rect]:stroke-primary">
                  <rect x={f.x} y={f.y} width={f.w} height={f.h} fill="#fff" stroke="#0f2118" />
                  <foreignObject x={f.x + 4} y={f.y + 4} width={f.w - 8} height={f.h - 8}>
                    <p className="text-[10px] leading-tight text-ink-soft">{f.label}</p>
                  </foreignObject>
                </g>
              </Link>
            ))}

            {sheds.map((s, i) => {
              const p = pos(s, i);
              const visible = show[s.status];
              const active = sel?.id === s.id;
              return (
                <g
                  key={s.id}
                  role="button"
                  tabIndex={visible ? 0 : -1}
                  aria-label={`Shed ${s.code}, ${shedLabel[s.status]}, ${s.areaSqm} square metres`}
                  aria-pressed={active}
                  onClick={() => visible && setSel(s)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && visible && (e.preventDefault(), setSel(s))}
                  className={cn("cursor-pointer outline-none transition-opacity [&:focus-visible_rect]:stroke-[3px]", !visible && "pointer-events-none opacity-15")}
                >
                  <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={fill[s.status]} stroke={active ? "#0f2118" : "#fff"} strokeWidth={active ? 3 : 2} />
                  <text x={p.x + p.w / 2} y={p.y + p.h / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill={s.status === "under-construction" ? "#0f2118" : "#fff"} style={{ pointerEvents: "none" }}>
                    {s.code}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="mt-3 text-[12px] text-muted">Schematic, not to scale. Positions and statuses are sample data pending the surveyed master plan.</p>
      </div>

      <aside className="lg:col-span-4" aria-live="polite">
        {sel ? (
          <div className="border border-rule bg-white lg:sticky lg:top-28">
            <div className="border-b border-rule p-6">
              <p className="eyebrow">Phase {sel.phase} · {sel.zone} Zone</p>
              <div className="mt-3 flex items-center justify-between">
                <p className="font-serif text-[34px] font-semibold">{sel.code}</p>
                <StatusChip tone={shedTone[sel.status]}>{shedLabel[sel.status]}</StatusChip>
              </div>
            </div>
            <dl className="px-6 py-2">
              {[
                ["Floor area", `${sel.areaSqm.toLocaleString("en")} m²`],
                ["Plot", `${sel.plotSqm.toLocaleString("en")} m²`],
                ["Clear height", `${sel.heightM} m`],
                ["Power", `${sel.powerKva.toLocaleString("en")} kVA`],
                ["Crane-ready", sel.craneReady ? "Yes" : "No"],
                ...(sel.tenantId ? [["Occupant", tenantNames[sel.tenantId] ?? "—"]] : []),
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-rule py-2.5 text-[14px] last:border-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium tabular">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-3 border-t border-rule p-6">
              <Link href={`/investment/sheds/${sel.code}`} className="text-[14px] font-medium text-primary hover:underline">Full specifications →</Link>
              {sel.status === "available" && (
                <Link href={`/investment/inquiry?shed=${sel.code}`} className="inline-flex h-11 items-center justify-center bg-primary px-5 text-[14px] font-medium text-white hover:bg-ink">
                  Inquire about {sel.code}
                </Link>
              )}
            </div>
          </div>
        ) : (
          <p className="text-muted">Select a shed on the plan.</p>
        )}
      </aside>
    </div>
  );
}
