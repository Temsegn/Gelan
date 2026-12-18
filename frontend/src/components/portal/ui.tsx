"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3, Download, FileText, Inbox, MoreHorizontal, Paperclip, Search, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Menu, MenuCheck, MenuLabel, useConfirm } from "@/components/app/kit";
import { useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { StatusChip } from "@/components/shared/status-chip";
import { priorityTone, statusLabel, statusTone, type CaseHistory, type CaseMessage, type Priority } from "@/lib/cases";
import { cn } from "@/lib/utils";

/* ---------------- formatting ---------------- */
export const fmtDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
export const fmtDateTime = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
export const fmtETB = (n: number) => `ETB ${new Intl.NumberFormat("en-US").format(n)}`;
export function fmtAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return fmtDate(iso);
}

/* ---------------- layout ---------------- */
export function PageHeader({ title, description, actions, back, meta }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; back?: { href: string; label: string }; meta?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-[12.5px] font-medium text-muted hover:text-ink">
            <ChevronLeft aria-hidden className="size-3.5" /> {back.label}
          </Link>
        )}
        <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.018em] md:text-[24px]">{title}</h1>
        {description && <p className="mt-1 max-w-[80ch] text-[13.5px] text-muted">{description}</p>}
        {meta && <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-muted">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </div>
  );
}

export function Panel({ title, sub, actions, children, className, bodyClass, id }: { title?: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; bodyClass?: string; id?: string }) {
  return (
    <section id={id} className={cn("app-card min-w-0 rounded-2xl", className)}>
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 px-5 pb-1 pt-4">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold leading-6 tracking-[-0.01em] text-ink">{title}</h2>}
            {sub && <p className="text-[12px] leading-4 text-muted">{sub}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2 print:hidden">{actions}</div>}
        </header>
      )}
      <div className={cn("p-5 pt-3", bodyClass)}>{children}</div>
    </section>
  );
}

/** Metric card. Used in a KpiGrid (module pages) or standalone. */
export function Kpi({ label, value, sub, tone, href, icon: Icon }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: "danger" | "success" | "warning"; href?: string; icon?: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        {Icon && (
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone === "danger" ? "bg-danger/10 text-danger" : tone === "warning" ? "bg-warning/10 text-warning" : "bg-gradient-to-br from-primary-tint to-[#d3ecdf] text-primary ring-1 ring-inset ring-primary/10")}>
            <Icon className="size-4" strokeWidth={1.9} />
          </span>
        )}
      </div>
      <p className={cn("num mt-1 text-[clamp(22px,2vw,28px)] font-semibold leading-none tracking-[-0.03em]", tone === "danger" && "text-danger", tone === "success" && "text-success", tone === "warning" && "text-warning")}>{value}</p>
      {sub && <p className="mt-2 text-[12.5px] text-muted">{sub}</p>}
    </>
  );
  const cls = "app-card group block rounded-2xl px-5 py-4";
  return href ? (
    <Link href={href} className={cn(cls, "app-card-hover")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function KpiGrid({ children, cols = 4 }: { children: React.ReactNode; cols?: 3 | 4 | 5 | 6 }) {
  return <div className={cn("grid grid-cols-2 gap-3 md:gap-4", cols === 3 && "md:grid-cols-3", cols === 4 && "md:grid-cols-4", cols === 5 && "md:grid-cols-5", cols === 6 && "md:grid-cols-3 xl:grid-cols-6")}>{children}</div>;
}

export function Skeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      <div className="h-7 w-56 animate-pulse rounded-md bg-[#eceeec]" />
      <div className="h-4 w-80 animate-pulse rounded-md bg-[#eceeec]" />
      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-rule bg-rule md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[84px] animate-pulse bg-white" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 animate-pulse rounded-md bg-[#eceeec]" style={{ opacity: 1 - i * 0.07 }} />
      ))}
    </div>
  );
}

export function Empty({ title, body, action, icon: Icon, compact }: { title: string; body?: string; action?: React.ReactNode; icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; compact?: boolean }) {
  return (
    <div className={cn("text-center", compact ? "px-4 py-8" : "rounded-xl border border-dashed border-rule-strong px-6 py-12")}>
      {Icon && (
        <span className="mx-auto mb-3 grid size-9 place-items-center rounded-full bg-paper text-subtle">
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
      )}
      <p className="text-[14px] font-semibold">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-[46ch] text-[13px] text-muted">{body}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function Status({ s }: { s: string }) {
  return <StatusChip tone={statusTone(s)}>{statusLabel(s)}</StatusChip>;
}
export function PriorityTag({ p }: { p?: Priority }) {
  if (!p) return null;
  const tone = priorityTone[p];
  return (
    <span className={cn("text-[12px] font-medium uppercase tracking-[0.08em]", tone === "danger" && "text-danger", tone === "warning" && "text-warning", tone === "info" && "text-info", tone === "neutral" && "text-subtle")}>{p}</span>
  );
}

export function DL({ items, cols = 2 }: { items: { label: string; value: React.ReactNode }[]; cols?: 1 | 2 | 3 }) {
  return (
    <dl className={cn("grid gap-x-8", cols === 2 && "sm:grid-cols-2", cols === 3 && "sm:grid-cols-3")}>
      {items.map((it) => (
        <div key={it.label} className="border-b border-rule py-2.5">
          <dt className="text-[12px] text-muted">{it.label}</dt>
          <dd className="mt-0.5 text-[14px]">{it.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------- forms ---------------- */
const inputCls = "block w-full rounded-md border border-rule-strong bg-white px-3 py-2 text-[14px] outline-none transition-colors placeholder:text-subtle focus:border-primary focus:ring-2 focus:ring-primary/15 aria-[invalid=true]:border-danger disabled:bg-paper disabled:text-muted";

export function Field({ label, hint, error, children, required, htmlFor, className }: { label: string; hint?: string; error?: string; children: React.ReactNode; required?: boolean; htmlFor?: string; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink-soft">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && !error && <p className="mt-1 text-[12px] text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={cn(inputCls, props.className)} />;
}
export function Select({ options, placeholder, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[]; placeholder?: string }) {
  return (
    <select {...props} className={cn(inputCls, "pr-8", props.className)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
    </select>
  );
}

export function FileDrop({ files, onChange, accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png", hint = "PDF, Word or image, up to 10 MB each" }: { files: { name: string; sizeKb: number }[]; onChange: (f: { name: string; sizeKb: number }[]) => void; accept?: string; hint?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const allowed = accept.split(",").map((a) => a.trim().toLowerCase());
  const add = (list: FileList | null) => {
    if (!list) return;
    setError("");
    const next = [...files];
    for (const f of Array.from(list)) {
      const ext = "." + (f.name.split(".").pop() ?? "").toLowerCase();
      if (!allowed.includes(ext)) {
        setError(`${f.name}: file type not allowed`);
        continue;
      }
      if (f.size > 10 * 1024 * 1024) {
        setError(`${f.name}: larger than 10 MB`);
        continue;
      }
      next.push({ name: f.name, sizeKb: Math.max(1, Math.round(f.size / 1024)) });
    }
    onChange(next);
  };
  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
        className={cn("flex flex-col items-center justify-center gap-2 border border-dashed px-6 py-8 text-center transition-colors", over ? "border-primary bg-primary-tint" : "border-rule-strong bg-paper/50")}
      >
        <Upload aria-hidden className="size-5 text-muted" strokeWidth={1.5} />
        <p className="text-[14px]">
          Drag files here or{" "}
          <button type="button" onClick={() => ref.current?.click()} className="font-medium text-primary underline underline-offset-2">
            browse
          </button>
        </p>
        <p className="text-[12px] text-muted">{hint}</p>
        <input ref={ref} type="file" multiple accept={accept} className="sr-only" onChange={(e) => add(e.target.files)} />
      </div>
      {error && <p role="alert" className="mt-2 text-[13px] text-danger">{error}</p>}
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-rule border border-rule">
          {files.map((f, i) => (
            <li key={f.name + i} className="flex items-center justify-between gap-3 px-3 py-2 text-[14px]">
              <span className="flex min-w-0 items-center gap-2">
                <Paperclip aria-hidden className="size-3.5 shrink-0 text-muted" />
                <span className="truncate">{f.name}</span>
                <span className="shrink-0 text-[12px] text-subtle">{f.sizeKb} KB</span>
              </span>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onChange(files.filter((_, j) => j !== i))} className="text-muted hover:text-danger">
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Btn({ variant = "primary", size = "md", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ink" | "outline" | "ghost" | "danger"; size?: "sm" | "md" }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-8 px-2.5 text-[13px]" : "h-9 px-3.5 text-[13.5px]",
        variant === "primary" && "bg-primary text-white hover:bg-primary-deep",
        variant === "ink" && "bg-ink text-white hover:bg-ink-soft",
        variant === "outline" && "border border-rule-strong bg-white text-ink hover:bg-paper",
        variant === "ghost" && "text-ink hover:bg-paper",
        variant === "danger" && "border border-danger/30 bg-white text-danger hover:bg-danger hover:text-white",
        className,
      )}
    />
  );
}

export function BtnLink({ href, variant = "primary", size = "md", children, className }: { href: string; variant?: "primary" | "ink" | "outline"; size?: "sm" | "md"; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors",
        size === "sm" ? "h-8 px-2.5 text-[13px]" : "h-9 px-3.5 text-[13.5px]",
        variant === "primary" && "bg-primary text-white hover:bg-primary-deep",
        variant === "ink" && "bg-ink text-white hover:bg-ink-soft",
        variant === "outline" && "border border-rule-strong bg-white text-ink hover:bg-paper",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Modal({ open, onOpenChange, title, description, children, wide }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#101814]/35" />
        <Dialog.Content className={cn("app-scope fixed left-1/2 top-1/2 z-[81] max-h-[90vh] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] shadow-[var(--shadow-pop)] data-[state=open]:animate-[menuIn_160ms_ease-out]", wide ? "max-w-[760px]" : "max-w-[520px]")}>
          <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-4">
            <div>
              <Dialog.Title className="text-[16px] font-semibold">{title}</Dialog.Title>
              {description ? <Dialog.Description className="mt-0.5 text-[13px] text-muted">{description}</Dialog.Description> : <Dialog.Description className="sr-only">{title}</Dialog.Description>}
            </div>
            <Dialog.Close aria-label="Close" className="text-muted hover:text-ink">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <div className="p-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ---------------- Timeline & thread ---------------- */
export function Timeline({ history, statuses }: { history: CaseHistory[]; statuses?: string[] }) {
  const done = new Set(history.map((h) => h.status));
  const current = history.at(-1)?.status;
  const upcoming = (statuses ?? []).filter((s) => !done.has(s) && !["draft", "rejected", "declined", "cancelled", "documents-requested", "awaiting-customer"].includes(s));
  const lastIdx = statuses ? statuses.indexOf(current ?? "") : -1;
  return (
    <ol className="relative">
      {history.map((h, i) => (
        <li key={i} className="relative grid grid-cols-[20px_1fr] gap-3 pb-6 last:pb-0">
          <span aria-hidden className={cn("relative z-10 mt-1 size-3 border-2", i === history.length - 1 ? "border-primary bg-primary" : "border-primary bg-white")} />
          {i < history.length - 1 + (upcoming.length ? 1 : 0) && <span aria-hidden className="absolute left-[5px] top-4 h-full w-px bg-primary/40" />}
          <div>
            <p className="text-[14px] font-medium">{statusLabel(h.status)}</p>
            <p className="text-[12px] text-muted">
              {fmtDateTime(h.at)} · {h.by}
            </p>
            {h.note && <p className="mt-1.5 border-l-2 border-accent bg-paper px-3 py-1.5 text-[13px]">{h.note}</p>}
          </div>
        </li>
      ))}
      {!["rejected", "declined", "cancelled", "closed"].includes(current ?? "") &&
        upcoming
          .filter((s) => statuses!.indexOf(s) > lastIdx)
          .map((s, i, arr) => (
            <li key={s} className="relative grid grid-cols-[20px_1fr] gap-3 pb-6 last:pb-0">
              <span aria-hidden className="relative z-10 mt-1 size-3 border-2 border-rule-strong bg-white" />
              {i < arr.length - 1 && <span aria-hidden className="absolute left-[5px] top-4 h-full w-px bg-rule" />}
              <p className="text-[14px] text-subtle">{statusLabel(s)}</p>
            </li>
          ))}
    </ol>
  );
}

export function Thread({ messages, viewerSide, onSend, placeholder = "Write a message…", allowInternal }: { messages: CaseMessage[]; viewerSide: "customer" | "staff"; onSend?: (body: string, internal: boolean) => void; placeholder?: string; allowInternal?: boolean }) {
  const [body, setBody] = useState("");
  const [internal, setInternal] = useState(false);
  const visible = viewerSide === "staff" ? messages : messages.filter((m) => !m.internal);
  return (
    <div>
      {visible.length === 0 ? (
        <p className="text-[14px] text-muted">No messages yet.</p>
      ) : (
        <ul className="space-y-4">
          {visible.map((m) => {
            const mine = m.side === viewerSide;
            return (
              <li key={m.id} className={cn("max-w-[85%]", mine ? "ml-auto" : "")}>
                <div className={cn("border px-4 py-3 text-[14px] leading-relaxed", m.internal ? "border-warning/40 bg-warning/5" : mine ? "border-primary/20 bg-primary-tint" : "border-rule bg-paper")}>
                  {m.internal && <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-warning">Internal note</p>}
                  {m.body}
                </div>
                <p className={cn("mt-1 text-[12px] text-muted", mine && "text-right")}>
                  {m.byName} · {fmtDateTime(m.at)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      {onSend && (
        <form
          className="mt-5 border-t border-rule pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!body.trim()) return;
            onSend(body.trim(), internal);
            setBody("");
          }}
        >
          <label htmlFor="thread-input" className="sr-only">
            Message
          </label>
          <Textarea id="thread-input" rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder={placeholder} />
          <div className="mt-3 flex items-center justify-between gap-3">
            {allowInternal ? (
              <label className="flex items-center gap-2 text-[13px] text-muted">
                <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} className="accent-[var(--gg-primary)]" />
                Internal note (not visible to customer)
              </label>
            ) : (
              <span />
            )}
            <Btn type="submit" variant="ink" disabled={!body.trim()}>
              {internal ? "Add note" : "Send"}
            </Btn>
          </div>
        </form>
      )}
    </div>
  );
}

export function DocList({ docs }: { docs: { name: string; sizeKb: number; uploadedAt?: string; by?: string }[] }) {
  if (!docs.length) return <p className="text-[14px] text-muted">No documents.</p>;
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {docs.map((d, i) => (
        <li key={d.name + i} className="flex items-center justify-between gap-3 py-2.5 text-[14px]">
          <span className="flex min-w-0 items-center gap-2.5">
            <FileText aria-hidden className="size-4 shrink-0 text-muted" strokeWidth={1.5} />
            <span className="truncate">{d.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-4 text-[12px] text-subtle">
            <span>{d.sizeKb} KB</span>
            {d.uploadedAt && <span className="hidden sm:inline">{fmtDate(d.uploadedAt)}</span>}
            <button type="button" aria-label={`Download ${d.name}`} className="text-ink hover:text-primary">
              <Download className="size-4" strokeWidth={1.5} />
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- DataTable ---------------- */
export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  /** Plain value for search, sort and CSV export. */
  value?: (row: T) => string | number;
  className?: string;
  sortable?: boolean;
  align?: "right";
  /** Hidden until the user turns it on in the column menu. */
  hidden?: boolean;
}
export interface Filter<T> {
  key: string;
  label: string;
  options: string[];
  match: (row: T, v: string) => boolean;
}
export interface BulkAction<T> {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  run: (rows: T[]) => void;
  danger?: boolean;
  /** Ask before running (destructive or approval actions). */
  confirm?: string;
}

const cmp = (a: string | number, b: string | number) => (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true }));

export function DataTable<T>({
  rows,
  columns,
  filters = [],
  rowHref,
  onRowClick,
  getRowId,
  searchPlaceholder = "Search",
  pageSize = 10,
  exportName,
  canExport = true,
  empty = "No records match.",
  emptyBody,
  toolbar,
  initialFilters,
  dateRange,
  bulkActions,
  rowActions,
  maxHeight,
  loading,
  footer,
  defaultSort,
  initialQuery,
}: {
  rows: T[];
  columns: Column<T>[];
  filters?: Filter<T>[];
  rowHref?: (row: T) => string;
  onRowClick?: (row: T) => void;
  getRowId?: (row: T) => string;
  searchPlaceholder?: string;
  pageSize?: number;
  exportName?: string;
  canExport?: boolean;
  empty?: string;
  emptyBody?: string;
  toolbar?: React.ReactNode;
  initialFilters?: Record<string, string>;
  /** Enables a from/to date filter on this value (ISO date). */
  dateRange?: { label: string; value: (row: T) => string };
  bulkActions?: BulkAction<T>[];
  rowActions?: (row: T) => React.ReactNode;
  /** Scroll inside the table with a sticky header. */
  maxHeight?: number;
  loading?: boolean;
  footer?: React.ReactNode;
  defaultSort?: { key: string; dir: 1 | -1 };
  initialQuery?: string;
}) {
  const [q, setQ] = useState(initialQuery ?? "");
  const [f, setF] = useState<Record<string, string>>(initialFilters ?? {});
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(defaultSort ?? null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(pageSize);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(columns.filter((c) => c.hidden).map((c) => c.key)));
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const confirm = useConfirm();
  const idOf = (r: T, i: number) => (getRowId ? getRowId(r) : String(i));

  const filtered = useMemo(() => {
    let r = rows;
    for (const flt of filters) {
      const v = f[flt.key];
      if (v) r = r.filter((row) => flt.match(row, v));
    }
    if (dateRange && (from || to)) {
      r = r.filter((row) => {
        const d = dateRange.value(row).slice(0, 10);
        return (!from || d >= from) && (!to || d <= to);
      });
    }
    if (q.trim()) {
      const needle = q.toLowerCase();
      r = r.filter((row) => columns.some((c) => String(c.value?.(row) ?? "").toLowerCase().includes(needle)));
    }
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.value) r = [...r].sort((a, b) => cmp(col.value!(a), col.value!(b)) * sort.dir);
    }
    return r;
  }, [rows, filters, f, q, sort, columns, dateRange, from, to]);

  const visible = columns.filter((c) => !hidden.has(c.key));
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const cur = Math.min(page, pages - 1);
  const slice = filtered.slice(cur * size, cur * size + size);
  const ids = new Map(rows.map((r, i) => [r, idOf(r, i)]));
  const selectedRows = rows.filter((r) => sel.has(ids.get(r)!));
  const pageIds = slice.map((r) => ids.get(r)!);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => sel.has(id));
  const activeFilters = Object.entries(f).filter(([, v]) => v);
  const hasFilters = activeFilters.length > 0 || !!q || !!from || !!to;

  const exportCsv = () => {
    const cols = visible.filter((c) => c.value);
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const src = selectedRows.length ? selectedRows : filtered;
    const csv = [cols.map((c) => esc(c.header)).join(","), ...src.map((r) => cols.map((c) => esc(c.value!(r))).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportName ?? "export"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${src.length} ${src.length === 1 ? "record" : "records"}`);
  };

  const runBulk = async (b: BulkAction<T>) => {
    if (b.confirm && !(await confirm({ title: b.confirm, body: `${selectedRows.length} selected ${selectedRows.length === 1 ? "record" : "records"} will be affected.`, confirmLabel: b.label, tone: b.danger ? "danger" : "primary" }))) return;
    b.run(selectedRows);
    setSel(new Set());
  };

  const reset = () => {
    setF({});
    setQ("");
    setFrom("");
    setTo("");
    setPage(0);
  };

  const ctl = "h-8 rounded-lg border border-rule bg-white px-2.5 text-[13px] outline-none transition-colors hover:border-rule-strong focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <div className="app-card min-w-0 rounded-2xl">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-rule px-3.5 py-3">
        <label className="relative min-w-[180px] flex-1 md:max-w-[320px]">
          <span className="sr-only">{searchPlaceholder}</span>
          <Search aria-hidden className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-subtle" strokeWidth={1.75} />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder={searchPlaceholder}
            className="h-8 w-full rounded-md border border-rule-strong pl-8 pr-3 text-[13px] outline-none placeholder:text-subtle focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </label>
        {filters.map((flt) => (
          <label key={flt.key} className="relative">
            <span className="sr-only">{flt.label}</span>
            <select
              value={f[flt.key] ?? ""}
              onChange={(e) => {
                setF({ ...f, [flt.key]: e.target.value });
                setPage(0);
              }}
              className={cn(ctl, "pr-7", f[flt.key] && "border-primary/50 bg-primary-tint/50 text-primary")}
            >
              <option value="">{flt.label}: All</option>
              {flt.options.map((o) => (
                <option key={o} value={o}>
                  {flt.label}: {statusLabel(o)}
                </option>
              ))}
            </select>
          </label>
        ))}
        {dateRange && (
          <span className="flex items-center gap-1 text-[12.5px] text-muted">
            <span className="hidden sm:inline">{dateRange.label}</span>
            <input type="date" aria-label={`${dateRange.label} from`} value={from} onChange={(e) => { setFrom(e.target.value); setPage(0); }} className={cn(ctl, "w-[128px]")} />
            <span aria-hidden>–</span>
            <input type="date" aria-label={`${dateRange.label} to`} value={to} onChange={(e) => { setTo(e.target.value); setPage(0); }} className={cn(ctl, "w-[128px]")} />
          </span>
        )}
        {hasFilters && (
          <button type="button" onClick={reset} className="h-8 px-1.5 text-[12.5px] font-medium text-primary hover:underline">
            Clear
          </button>
        )}
        <span className="ml-auto flex items-center gap-2">
          {toolbar}
          <Menu
            label="Columns"
            trigger={
              <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rule-strong bg-white px-2.5 text-[13px] font-medium hover:bg-paper">
                <Columns3 className="size-3.5" strokeWidth={1.75} /> <span className="hidden sm:inline">Columns</span>
              </button>
            }
          >
            <MenuLabel>Show columns</MenuLabel>
            {columns.map((c) => (
              <MenuCheck
                key={c.key}
                checked={!hidden.has(c.key)}
                onChange={(v) => {
                  const n = new Set(hidden);
                  if (v) n.delete(c.key);
                  else if (visible.length > 1) n.add(c.key);
                  setHidden(n);
                }}
              >
                {c.header || c.key}
              </MenuCheck>
            ))}
          </Menu>
          {exportName && canExport && (
            <Btn variant="outline" size="sm" onClick={exportCsv}>
              <Download className="size-3.5" /> Export
            </Btn>
          )}
        </span>
      </div>

      {/* bulk bar */}
      <AnimatePresence initial={false}>
        {bulkActions && selectedRows.length > 0 && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.16 }} className="overflow-hidden border-b border-rule bg-primary-tint/60">
            <div className="flex flex-wrap items-center gap-2 px-3 py-2 text-[13px]">
              <span className="num font-medium text-primary">{selectedRows.length} selected</span>
              <button type="button" onClick={() => setSel(new Set())} className="text-[12.5px] text-muted hover:text-ink">
                Deselect
              </button>
              <span className="ml-auto flex flex-wrap gap-2">
                {bulkActions.map((b) => (
                  <Btn key={b.label} size="sm" variant={b.danger ? "danger" : "outline"} onClick={() => runBulk(b)}>
                    {b.icon && <b.icon className="size-3.5" />} {b.label}
                  </Btn>
                ))}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn("scroll-thin overflow-x-auto", maxHeight && "overflow-y-auto")} style={maxHeight ? { maxHeight } : undefined}>
        <table className="w-full text-left text-[13.5px]">
          <thead className={cn(maxHeight && "sticky top-0 z-10")}>
            <tr className="border-b border-rule bg-[#f8faf9]/80 text-[11.5px] uppercase tracking-[0.06em] text-subtle">
              {bulkActions && (
                <th scope="col" className="w-10 px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allOnPage}
                    onChange={() => {
                      const n = new Set(sel);
                      pageIds.forEach((id) => (allOnPage ? n.delete(id) : n.add(id)));
                      setSel(n);
                    }}
                    className="size-3.5 accent-[var(--gg-primary)]"
                  />
                </th>
              )}
              {visible.map((c) => {
                const sorted = sort?.key === c.key;
                return (
                  <th key={c.key} scope="col" aria-sort={sorted ? (sort!.dir === 1 ? "ascending" : "descending") : undefined} className={cn("whitespace-nowrap px-4 py-2 font-medium", c.align === "right" && "text-right", c.className)}>
                    {c.sortable && c.value ? (
                      <button type="button" className={cn("inline-flex items-center gap-1 hover:text-ink", sorted && "text-ink")} onClick={() => setSort(sorted ? { key: c.key, dir: (sort!.dir * -1) as 1 | -1 } : { key: c.key, dir: 1 })}>
                        {c.header}
                        {sorted ? sort!.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-40" />}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
              {rowActions && <th scope="col" className="w-10 px-2 py-2"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-rule">
                  <td colSpan={visible.length + (bulkActions ? 1 : 0) + (rowActions ? 1 : 0)} className="px-4 py-3">
                    <div className="h-4 animate-pulse rounded bg-[#eceeec]" style={{ width: `${70 - i * 8}%` }} />
                  </td>
                </tr>
              ))
            ) : slice.length === 0 ? (
              <tr>
                <td colSpan={visible.length + (bulkActions ? 1 : 0) + (rowActions ? 1 : 0)}>
                  <Empty compact icon={Inbox} title={hasFilters ? "No records match these filters" : empty} body={hasFilters ? "Try a different search or clear the filters." : emptyBody} action={hasFilters ? <Btn size="sm" variant="outline" onClick={reset}>Clear filters</Btn> : undefined} />
                </td>
              </tr>
            ) : (
              slice.map((row) => {
                const id = ids.get(row)!;
                const checked = sel.has(id);
                return (
                  <tr
                    key={id}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn("group border-b border-rule/70 transition-colors last:border-b-0 hover:bg-[linear-gradient(90deg,rgb(23_107_82/0.05),rgb(23_107_82/0.015))]", checked && "bg-primary-tint/40", onRowClick && "cursor-pointer")}
                  >
                    {bulkActions && (
                      <td className="px-3 py-2.5 align-top" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label="Select row"
                          checked={checked}
                          onChange={() => {
                            const n = new Set(sel);
                            if (checked) n.delete(id);
                            else n.add(id);
                            setSel(n);
                          }}
                          className="mt-0.5 size-3.5 accent-[var(--gg-primary)]"
                        />
                      </td>
                    )}
                    {visible.map((c, ci) => (
                      <td key={c.key} className={cn("px-4 py-2.5 align-top", c.align === "right" && "num text-right", c.className)}>
                        {ci === 0 && rowHref ? (
                          <Link href={rowHref(row)} onClick={(e) => e.stopPropagation()} className="font-medium text-ink hover:text-primary hover:underline">
                            {c.cell(row)}
                          </Link>
                        ) : (
                          c.cell(row)
                        )}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="px-2 py-1.5 text-right align-top" onClick={(e) => e.stopPropagation()}>
                        <Menu
                          label="Row actions"
                          trigger={
                            <button type="button" aria-label="Row actions" className="grid size-7 place-items-center rounded-md text-muted hover:bg-paper hover:text-ink">
                              <MoreHorizontal className="size-4" />
                            </button>
                          }
                        >
                          {rowActions(row)}
                        </Menu>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
          {footer && <tfoot>{footer}</tfoot>}
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule px-4 py-2 text-[12.5px] text-muted">
        <span className="num">
          {filtered.length === 0 ? 0 : cur * size + 1}–{Math.min(filtered.length, (cur + 1) * size)} of {filtered.length}
          {filtered.length !== rows.length && <span className="text-subtle"> (filtered from {rows.length})</span>}
        </span>
        <span className="flex items-center gap-3">
          <label className="flex items-center gap-1.5">
            Rows
            <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }} className="h-7 rounded-md border border-rule-strong bg-white px-1.5 text-[12.5px]">
              {Array.from(new Set([10, 25, 50, pageSize])).sort((a, b) => a - b).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <span className="flex items-center gap-0.5">
            <button type="button" aria-label="Previous page" disabled={cur === 0} onClick={() => setPage(cur - 1)} className="grid size-7 place-items-center rounded-md hover:bg-paper disabled:opacity-30">
              <ChevronLeft className="size-4" />
            </button>
            <span className="num min-w-[3.5em] text-center">
              {cur + 1} / {pages}
            </span>
            <button type="button" aria-label="Next page" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} className="grid size-7 place-items-center rounded-md hover:bg-paper disabled:opacity-30">
              <ChevronRight className="size-4" />
            </button>
          </span>
        </span>
      </div>
    </div>
  );
}

/** Simple tabs bar (links or buttons). */
export function TabBar({ tabs, active, onChange }: { tabs: { id: string; label: string; count?: number }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="mb-5 flex gap-5 overflow-x-auto border-b border-rule">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={active === t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={cn("relative whitespace-nowrap pb-2.5 text-[13.5px] font-medium transition-colors", active === t.id ? "text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-primary" : "text-muted hover:text-ink")}
        >
          {t.label}
          {t.count !== undefined && <span className="num ml-1.5 rounded bg-paper px-1.5 py-px text-[11.5px] text-muted">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
