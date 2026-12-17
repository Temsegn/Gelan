"use client";

/**
 * Demo data store shared by every portal. Persists to localStorage and syncs across tabs,
 * so an officer changing a status in /admin is reflected in the investor's or tenant's portal.
 *
 * Every mutation here corresponds to a future NestJS endpoint (noted per function).
 */
import { useSyncExternalStore } from "react";
import { caseKinds, type CaseKind, type CaseRecord, type Priority } from "@/lib/cases";
import { demoUsers, getUser, type DemoUser } from "@/lib/auth/roles";
import { buildSeed, type ContentItem, type ContentStatus, type DemoDB, type MarketProduct } from "@/mocks/data/portal";

const KEY = "gg-demo-db";
const demoUserEmails = new Set(demoUsers.map((u) => u.email.toLowerCase()));
let state: DemoDB | null = null;
const listeners = new Set<() => void>();

function load(): DemoDB {
  if (state) return state;
  const seed = buildSeed();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDB;
      if (parsed.version === seed.version) return (state = parsed);
    }
  } catch {
    /* ignore */
  }
  state = seed;
  persist();
  return state;
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* quota — ignore in demo */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function update(fn: (d: DemoDB) => DemoDB) {
  state = fn(load());
  persist();
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && e.newValue) {
      state = JSON.parse(e.newValue);
      emit();
    }
  });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Returns null during SSR / first render, so pages render a skeleton and never mismatch. */
export function useDB(): DemoDB | null {
  return useSyncExternalStore(subscribe, load, () => null);
}

export function resetDemo() {
  state = buildSeed();
  persist();
  emit();
}

/* ---------------- helpers ---------------- */
const now = () => new Date().toISOString();
const rand = () => Math.floor(100000 + Math.random() * 900000);

function audit(d: DemoDB, actor: DemoUser | undefined, action: string, entity: string, detail: string): DemoDB {
  return {
    ...d,
    audit: [{ id: `a-${Date.now()}`, at: now(), actor: actor?.name ?? "System", role: actor?.role ?? "system", action, entity, detail, ip: "10.20.1.50" }, ...d.audit],
  };
}

function notify(d: DemoDB, userId: string | undefined, title: string, body: string, href: string): DemoDB {
  if (!userId) return d;
  return { ...d, notifications: [{ id: `n-${Date.now()}-${rand()}`, userId, title, body, href, at: now(), read: false }, ...d.notifications] };
}

export function caseHref(c: CaseRecord, viewer: "owner" | "staff" | "counterpart"): string {
  if (viewer === "staff") {
    if (c.kind === "investment-inquiry" || c.kind === "investment-application") return `/admin/investment/${c.ref}`;
    if (c.kind === "ticket" || c.kind === "complaint") return `/admin/helpdesk/${c.ref}`;
    if (c.kind === "leave") return `/admin/hr/${c.ref}`;
    if (c.kind === "product-inquiry" || c.kind === "connection") return `/admin/marketplace/${c.ref}`;
    return `/admin/tenant-services/${c.ref}`;
  }
  if (viewer === "counterpart") return c.kind === "connection" ? `/portal/supplier/connections/${c.ref}` : `/portal/supplier/inquiries/${c.ref}`;
  const owner = getUser(c.ownerId);
  if (c.kind === "leave") return `/portal/employee/leave/${c.ref}`;
  if (owner?.role === "investor") return c.kind === "investment-inquiry" ? `/portal/investor/inquiries/${c.ref}` : c.kind === "investment-application" ? `/portal/investor/applications/${c.ref}` : `/portal/investor/requests/${c.ref}`;
  if (owner?.role === "tenant" || owner?.role === "supplier") return `/portal/tenant/requests/${c.ref}`;
  return `/track?ref=${c.ref}`;
}

/* ---------------- cases ---------------- */

/** POST /api/v1/cases */
export function createCase(input: {
  kind: CaseKind;
  title: string;
  owner: { id: string; name: string; email: string; org?: string };
  category?: string;
  priority?: Priority;
  fields: { label: string; value: string }[];
  documents?: string[];
  counterpartId?: string;
  status?: string;
}): CaseRecord {
  const cfg = caseKinds[input.kind];
  const createdAt = now();
  const status = input.status ?? (cfg.statuses[0] === "draft" ? "submitted" : cfg.statuses[0]);
  const rec: CaseRecord = {
    ref: `${cfg.prefix}-${new Date().getFullYear()}-${rand()}`,
    kind: input.kind,
    title: input.title,
    status,
    ownerId: input.owner.id,
    ownerName: input.owner.name,
    ownerOrg: input.owner.org,
    ownerEmail: input.owner.email,
    category: input.category,
    priority: input.priority ?? "normal",
    department: cfg.department,
    counterpartId: input.counterpartId,
    createdAt,
    updatedAt: createdAt,
    dueAt: new Date(Date.now() + cfg.slaHours * 3600000).toISOString(),
    fields: input.fields,
    documents: (input.documents ?? []).map((name) => ({ name, sizeKb: 200 + Math.floor(Math.random() * 1500), uploadedAt: createdAt, by: input.owner.name })),
    history: [{ status, at: createdAt, by: input.owner.name }],
    messages: [],
  };
  update((d) => {
    let next = { ...d, cases: [rec, ...d.cases] };
    next = notify(next, input.counterpartId, `New ${cfg.label.toLowerCase()}`, `${rec.ref}: ${rec.title}`, caseHref(rec, "counterpart"));
    next = audit(next, getUser(input.owner.id), "case.create", rec.ref, `${cfg.label} created`);
    return next;
  });
  return rec;
}

/** PATCH /api/v1/cases/:ref/status */
export function transitionCase(ref: string, status: string, actor: DemoUser, note?: string) {
  update((d) => {
    const c = d.cases.find((x) => x.ref === ref);
    if (!c) return d;
    const at = now();
    const updated: CaseRecord = { ...c, status, updatedAt: at, history: [...c.history, { status, at, by: actor.name, note }] };
    let next = { ...d, cases: d.cases.map((x) => (x.ref === ref ? updated : x)) };
    if (c.ownerId !== actor.id) next = notify(next, c.ownerId, `Status updated: ${status.replace(/-/g, " ")}`, `${ref} — ${c.title}${note ? ` · ${note}` : ""}`, caseHref(c, "owner"));
    return audit(next, actor, "case.status", ref, `${c.status} → ${status}${note ? ` (${note})` : ""}`);
  });
}

/** PATCH /api/v1/cases/:ref/assign */
export function assignCase(ref: string, assigneeId: string, actor: DemoUser) {
  update((d) => {
    const c = d.cases.find((x) => x.ref === ref);
    if (!c) return d;
    const a = getUser(assigneeId);
    let next = { ...d, cases: d.cases.map((x) => (x.ref === ref ? { ...x, assigneeId, department: a?.department ?? x.department, updatedAt: now() } : x)) };
    next = notify(next, assigneeId, "Assigned to you", `${ref} — ${c.title}`, caseHref(c, "staff"));
    return audit(next, actor, "case.assign", ref, `Assigned to ${a?.name ?? assigneeId}`);
  });
}

/** POST /api/v1/cases/:ref/messages */
export function addMessage(ref: string, actor: DemoUser, body: string, side: "customer" | "staff", internal = false) {
  update((d) => {
    const c = d.cases.find((x) => x.ref === ref);
    if (!c) return d;
    const msg = { id: `m-${Date.now()}`, at: now(), byId: actor.id, byName: actor.name, side, body, internal };
    let next = { ...d, cases: d.cases.map((x) => (x.ref === ref ? { ...x, messages: [...x.messages, msg], updatedAt: msg.at } : x)) };
    if (!internal) {
      if (side === "staff") next = notify(next, c.ownerId, "New message", `${ref}: ${body.slice(0, 80)}`, caseHref(c, "owner"));
      else if (c.counterpartId && actor.id !== c.counterpartId) next = notify(next, c.counterpartId, "New message", `${ref}: ${body.slice(0, 80)}`, caseHref(c, "counterpart"));
      else if (c.assigneeId) next = notify(next, c.assigneeId, "Customer replied", `${ref}: ${body.slice(0, 80)}`, caseHref(c, "staff"));
    }
    return internal ? audit(next, actor, "case.note", ref, "Internal note added") : next;
  });
}

/** POST /api/v1/cases/:ref/documents */
export function addDocuments(ref: string, actor: DemoUser, files: { name: string; sizeKb: number }[]) {
  update((d) => {
    const at = now();
    const next = {
      ...d,
      cases: d.cases.map((x) => (x.ref === ref ? { ...x, updatedAt: at, documents: [...x.documents, ...files.map((f) => ({ ...f, uploadedAt: at, by: actor.name }))] } : x)),
    };
    return audit(next, actor, "case.document", ref, `${files.length} document(s) uploaded`);
  });
}

/** POST /api/v1/cases/:ref/submit (drafts) */
export function updateCaseFields(ref: string, fields: { label: string; value: string }[], title?: string) {
  update((d) => ({ ...d, cases: d.cases.map((x) => (x.ref === ref ? { ...x, fields, title: title ?? x.title, updatedAt: now() } : x)) }));
}

/* ---------------- notifications ---------------- */
export function markNotificationsRead(userId: string, id?: string) {
  update((d) => ({ ...d, notifications: d.notifications.map((n) => (n.userId === userId && (!id || n.id === id) ? { ...n, read: true } : n)) }));
}

/* ---------------- marketplace ---------------- */
/** POST/PUT /api/v1/products */
export function saveProduct(p: Omit<MarketProduct, "updatedAt">, actor: DemoUser) {
  update((d) => {
    const exists = d.products.some((x) => x.id === p.id);
    const rec = { ...p, updatedAt: now() };
    let next = { ...d, products: exists ? d.products.map((x) => (x.id === p.id ? rec : x)) : [rec, ...d.products] };
    if (p.status === "pending") next = notify(next, "u-tenantoff", "Product awaiting approval", `${p.company}: ${p.name}`, "/admin/marketplace");
    return audit(next, actor, exists ? "product.update" : "product.create", p.id, `${p.name} (${p.status})`);
  });
}

/** PATCH /api/v1/products/:id/approval */
export function reviewProduct(id: string, status: "approved" | "rejected", actor: DemoUser) {
  update((d) => {
    const p = d.products.find((x) => x.id === id);
    if (!p) return d;
    let next = { ...d, products: d.products.map((x) => (x.id === id ? { ...x, status, updatedAt: now() } : x)) };
    next = notify(next, p.supplierId, `Product ${status}`, p.name, "/portal/supplier/products");
    return audit(next, actor, `product.${status}`, id, p.name);
  });
}

/* ---------------- CMS ---------------- */
/** PATCH /api/v1/content/:id */
export function saveContent(item: ContentItem, actor: DemoUser, note: string, status?: ContentStatus) {
  update((d) => {
    const exists = d.content.some((x) => x.id === item.id);
    const v = (item.versions.at(-1)?.v ?? 0) + 1;
    const rec: ContentItem = { ...item, status: status ?? item.status, updatedAt: now(), versions: [...item.versions, { v, at: now(), by: actor.name, note }] };
    let next = { ...d, content: exists ? d.content.map((x) => (x.id === item.id ? rec : x)) : [rec, ...d.content] };
    if (status === "in-review") next = notify(next, "u-approver", "Content awaiting approval", rec.title, `/admin/cms/${rec.id}`);
    if (status && ["approved", "published"].includes(status) && rec.authorId !== actor.id) next = notify(next, rec.authorId, `Content ${status}`, rec.title, `/admin/cms/${rec.id}`);
    return audit(next, actor, status ? `content.${status}` : "content.save", rec.id, `${rec.title} — ${note}`);
  });
}

/* ---------------- users & roles ---------------- */
export function updateUser(id: string, patch: Partial<{ active: boolean; role: string; mfa: boolean }>, actor: DemoUser) {
  update((d) => {
    const next = { ...d, users: d.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) };
    return audit(next, actor, "user.update", id, JSON.stringify(patch));
  });
}

/** POST /users/invite — creates an account that can sign in with the demo password. */
export function inviteUser(input: { name: string; email: string; role: string; department?: string }, actor: DemoUser): { ok: true; id: string } | { ok: false; error: string } {
  const d = load();
  const email = input.email.trim().toLowerCase();
  const taken = d.users.some((u) => u.email?.toLowerCase() === email) || demoUserEmails.has(email);
  if (taken) return { ok: false, error: "An account with this email already exists." };
  const id = `u-inv-${Date.now().toString(36)}`;
  update((db) => audit({ ...db, users: [...db.users, { id, name: input.name.trim(), email, role: input.role, department: input.department, active: true, mfa: false, invited: true }] }, actor, "user.invite", id, `${input.name} <${email}> as ${input.role}`));
  return { ok: true, id };
}

/** PUT /roles/:role/permissions — `change` describes the edit for the audit log. */
export function setRolePerms(role: string, perms: string[], actor: DemoUser, change: string) {
  update((d) => audit({ ...d, rolePerms: { ...d.rolePerms, [role]: perms } }, actor, "role.permissions", role, change));
}
