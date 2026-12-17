/**
 * Demo persistence. Submissions are stored in localStorage so a submitted form
 * appears in tracking and admin screens. Replace with NestJS API calls.
 */
const KEY = "gg-demo-store-v1";

type Store = Record<string, unknown[]>;

function read(): Store {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Store;
  } catch {
    return {};
  }
}

export function appendRecord<T>(collection: string, record: T): T {
  const s = read();
  s[collection] = [...(s[collection] ?? []), record];
  window.localStorage.setItem(KEY, JSON.stringify(s));
  return record;
}

export function listRecords<T>(collection: string): T[] {
  return (read()[collection] ?? []) as T[];
}

export function makeReference(prefix: string): string {
  const year = new Date().getFullYear();
  const n = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${year}-${n}`;
}

export const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms));
