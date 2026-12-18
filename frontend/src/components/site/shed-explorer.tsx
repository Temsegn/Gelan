"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { StatusChip } from "@/components/shared/status-chip";
import { cn } from "@/lib/utils";
import type { Shed } from "@/types";

export const shedTone = { available: "success", reserved: "warning", occupied: "neutral", "under-construction": "info" } as const;
export const shedLabel = { available: "Available", reserved: "Reserved", occupied: "Occupied", "under-construction": "Under construction" } as const;

const sizeBands = [
  { id: "all", label: "Any size" },
  { id: "s", label: "Up to 1,500 m²", test: (a: number) => a <= 1500 },
  { id: "m", label: "1,500 – 3,000 m²", test: (a: number) => a > 1500 && a <= 3000 },
  { id: "l", label: "Over 3,000 m²", test: (a: number) => a > 3000 },
];

export function ShedExplorer({ sheds, sectorNames }: { sheds: Shed[]; sectorNames: Record<string, string> }) {
  const [status, setStatus] = useState("available");
  const [size, setSize] = useState("all");
  const [zone, setZone] = useState("all");
  const [sector, setSector] = useState("all");
  const [view, setView] = useState<"table" | "grid">("table");

  const list = useMemo(
    () =>
      sheds.filter(
        (s) =>
          (status === "all" || s.status === status) &&
          (zone === "all" || s.zone === zone) &&
          (sector === "all" || s.suitableFor.includes(sector)) &&
          (size === "all" || sizeBands.find((b) => b.id === size)?.test?.(s.areaSqm)),
      ),
    [sheds, status, size, zone, sector],
  );

  const sel = "h-10 border border-rule bg-white px-3 pr-8 text-[14px] focus:border-ink focus:outline-none";
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 border-y border-ink py-4">
        <label className="grid gap-1 text-[12px] uppercase tracking-[0.08em] text-muted">
          Status
          <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {Object.entries(shedLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-[12px] uppercase tracking-[0.08em] text-muted">
          Floor area
          <select className={sel} value={size} onChange={(e) => setSize(e.target.value)}>
            {sizeBands.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-[12px] uppercase tracking-[0.08em] text-muted">
          Zone
          <select className={sel} value={zone} onChange={(e) => setZone(e.target.value)}>
            <option value="all">All zones</option>
            <option value="North">North</option>
            <option value="South">South</option>
          </select>
        </label>
        <label className="grid gap-1 text-[12px] uppercase tracking-[0.08em] text-muted">
          Suitable for
          <select className={sel} value={sector} onChange={(e) => setSector(e.target.value)}>
            <option value="all">All sectors</option>
            {Object.entries(sectorNames).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <div className="ml-auto flex items-center gap-4">
          <p className="text-[14px] text-muted" aria-live="polite">
            <span className="font-semibold text-ink tabular">{list.length}</span> sheds
          </p>
          <div className="flex border border-rule" role="group" aria-label="View">
            {(["table", "grid"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={cn("h-9 px-3 text-[13px] capitalize", view === v ? "bg-ink text-white" : "text-ink-soft hover:bg-paper")}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="py-16 text-center text-muted">No sheds match these filters.</p>
      ) : view === "table" ? (
        <>
        {/* Phones: stacked rows instead of a wide table */}
        <ul className="md:hidden">
          {list.map((s) => (
            <li key={s.id} className="border-b border-rule">
              <Link href={`/investment/sheds/${s.code}`} className="flex items-center justify-between gap-4 py-4">
                <span>
                  <span className="block font-serif text-[20px] font-semibold text-primary">{s.code}</span>
                  <span className="mt-1 block text-[13px] text-muted tabular">{s.areaSqm.toLocaleString("en")} m² · {s.powerKva.toLocaleString("en")} kVA · {s.zone}</span>
                </span>
                <span className="flex items-center gap-3">
                  <StatusChip tone={shedTone[s.status]}>{shedLabel[s.status]}</StatusChip>
                  <span aria-hidden className="text-primary">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-rule text-[12px] uppercase tracking-[0.08em] text-muted">
                <th className="py-3 font-medium">Shed</th>
                <th className="py-3 font-medium">Zone</th>
                <th className="py-3 text-right font-medium">Floor area</th>
                <th className="py-3 text-right font-medium">Plot</th>
                <th className="py-3 text-right font-medium">Height</th>
                <th className="py-3 text-right font-medium">Power</th>
                <th className="py-3 pl-6 font-medium">Status</th>
                <th className="py-3"><span className="sr-only">Details</span></th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className="group border-b border-rule transition-colors hover:bg-paper">
                  <td className="py-4 font-serif text-[18px] font-semibold">
                    <Link href={`/investment/sheds/${s.code}`} className="hover:text-primary">{s.code}</Link>
                  </td>
                  <td className="py-4 text-ink-soft">{s.zone}</td>
                  <td className="py-4 text-right tabular">{s.areaSqm.toLocaleString("en")} m²</td>
                  <td className="py-4 text-right tabular text-ink-soft">{s.plotSqm.toLocaleString("en")} m²</td>
                  <td className="py-4 text-right tabular text-ink-soft">{s.heightM} m</td>
                  <td className="py-4 text-right tabular text-ink-soft">{s.powerKva.toLocaleString("en")} kVA</td>
                  <td className="py-4 pl-6"><StatusChip tone={shedTone[s.status]}>{shedLabel[s.status]}</StatusChip></td>
                  <td className="py-4 text-right">
                    <Link href={`/investment/sheds/${s.code}`} aria-label={`View shed ${s.code}`} className="arrow-nudge text-primary"><span className="arrow">→</span></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <ul className="grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <li key={s.id} className="bg-white">
              <Link href={`/investment/sheds/${s.code}`} className="group block p-6 transition-colors hover:bg-paper">
                <div className="flex items-start justify-between">
                  <p className="font-serif text-[clamp(22px,2.2vw,28px)] font-semibold group-hover:text-primary">{s.code}</p>
                  <StatusChip tone={shedTone[s.status]}>{shedLabel[s.status]}</StatusChip>
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-y-3 text-[14px]">
                  <dt className="text-muted">Floor area</dt><dd className="text-right tabular">{s.areaSqm.toLocaleString("en")} m²</dd>
                  <dt className="text-muted">Power</dt><dd className="text-right tabular">{s.powerKva.toLocaleString("en")} kVA</dd>
                  <dt className="text-muted">Zone</dt><dd className="text-right">{s.zone}</dd>
                  <dt className="text-muted">Crane-ready</dt><dd className="text-right">{s.craneReady ? "Yes" : "No"}</dd>
                </dl>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
