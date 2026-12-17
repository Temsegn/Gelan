import type { Shed, ShedStatus } from "@/types";

/** SAMPLE DATA — shed register pending verification. */
const statuses: ShedStatus[] = ["occupied", "available", "occupied", "reserved", "available", "occupied"];
const suits = [
  ["light-manufacturing", "agro-processing"],
  ["assembly-engineering"],
  ["agro-processing"],
  ["light-manufacturing"],
  ["sme", "light-manufacturing"],
  ["construction-materials", "assembly-engineering"],
];

export const sheds: Shed[] = Array.from({ length: 24 }, (_, i) => {
  const n = i + 1;
  const large = n % 4 === 0;
  return {
    id: `shed-${n}`,
    code: `A-${String(n).padStart(2, "0")}`,
    phase: 1,
    zone: n <= 12 ? "North" : "South",
    areaSqm: large ? 5500 : n % 3 === 0 ? 1100 : 2750,
    plotSqm: large ? 11000 : n % 3 === 0 ? 2400 : 5600,
    heightM: large ? 12 : 9,
    powerKva: large ? 1600 : n % 3 === 0 ? 315 : 800,
    craneReady: large,
    status: n > 20 ? "under-construction" : statuses[i % statuses.length],
    suitableFor: suits[i % suits.length],
    tenantId: statuses[i % statuses.length] === "occupied" && n <= 20 ? `t-${(i % 8) + 1}` : undefined,
    verified: false,
  };
});

export const getShed = (code: string) => sheds.find((s) => s.code.toLowerCase() === code.toLowerCase());
