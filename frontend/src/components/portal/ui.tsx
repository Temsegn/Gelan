"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Download, FileText, Paperclip, Search, Upload, X } from "lucide-react";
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
export function PageHeader({ title, description, actions, back }: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-rule pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink">
            <ChevronLeft aria-hidden className="size-3.5" /> {back.label}
          </Link>
        )}
        <h1 className="font-serif text-[28px] font-semibold leading-tight md:text-[32px]">{title}</h1>
        {description && <p className="mt-2 max-w-[70ch] text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({ title, actions, children, className, bodyClass }: { title?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={cn("border border-rule bg-white", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
          {title && <h2 className="font-sans text-[14px] font-semibold tracking-normal text-ink">{title}</h2>}
          {actions}
        </header>
      )}
      <div className={cn("p-5", bodyClass)}>{children}</div>
    </section>
  );
}

export function Kpi({ label, value, sub, tone, href }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: "danger" | "success" | "warning"; href?: string }) {
  const body = (
    <>
      <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-subtle">{label}</p>
      <p className={cn("mt-2 font-serif text-[30px] font-semibold leading-none tabular", tone === "danger" && "text-danger", tone === "success" && "text-success", tone === "warning" && "text-warning")}>{value}</p>
      {sub && <p className="mt-2 text-[13px] text-muted">{sub}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="block border border-rule bg-white p-5 transition-colors hover:border-ink">
      {body}
    </Link>
  ) : (
    <div className="border border-rule bg-white p-5">{body}</div>
  );
}

export function KpiGrid({ children, cols = 4 }: { children: React.ReactNode; cols?: 3 | 4 | 5 | 6 }) {
  return <div className={cn("grid grid-cols-2 gap-px bg-rule [&>*]:border-0", cols === 3 && "md:grid-cols-3", cols === 4 && "md:grid-cols-4", cols === 5 && "md:grid-cols-5", cols === 6 && "md:grid-cols-3 xl:grid-cols-6", "border border-rule")}>{children}</div>;
}

export function Skeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-64 animate-pulse bg-paper" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 animate-pulse bg-paper" />
      ))}
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
      <p className="font-serif text-[20px] font-semibold">{title}</p>
      {body && <p className="mx-auto mt-2 max-w-[48ch] text-[14px] text-muted">{body}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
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
        <div key={it.label} className="border-b border-rule py-3">
          <dt className="text-[12px] uppercase tracking-[0.08em] text-subtle">{it.label}</dt>
          <dd className="mt-1 text-[15px]">{it.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------- forms ---------------- */
const inputCls = "block w-full rounded-xs border border-rule-strong bg-white px-3.5 py-2.5 text-[15px] outline-none transition-colors focus:border-ink aria-[invalid=true]:border-danger disabled:bg-paper disabled:text-muted";

export function Field({ label, hint, error, children, required, htmlFor, className }: { label: string; hint?: string; error?: string; children: React.ReactNode; required?: boolean; htmlFor?: string; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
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
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
        variant === "primary" && "bg-primary text-white hover:bg-primary-deep",
        variant === "ink" && "bg-ink text-white hover:bg-ink-soft",
        variant === "outline" && "border border-rule-strong bg-white text-ink hover:border-ink",
        variant === "ghost" && "text-ink hover:bg-paper",
        variant === "danger" && "border border-danger/40 bg-white text-danger hover:bg-danger hover:text-white",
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
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xs font-medium transition-colors",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
        variant === "primary" && "bg-primary text-white hover:bg-primary-deep",
        variant === "ink" && "bg-ink text-white hover:bg-ink-soft",
        variant === "outline" && "border border-rule-strong bg-white text-ink hover:border-ink",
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
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink/40" />
        <Dialog.Content className={cn("fixed left-1/2 top-1/2 z-[81] max-h-[90vh] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto border border-rule bg-white shadow-float", wide ? "max-w-[760px]" : "max-w-[520px]")}>
          <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-4">
            <div>
              <Dialog.Title className="font-serif text-[20px] font-semibold">{title}</Dialog.Title>
              {description ? <Dialog.Description className="mt-1 text-[14px] text-muted">{description}</Dialog.Description> : <Dialog.Description className="sr-only">{title}</Dialog.Description>}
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
}
export interface Filter<T> {
  key: string;
  label: string;
  options: string[];
  match: (row: T, v: string) => boolean;
}

export function DataTable<T>({
  rows,
  columns,
  filters = [],
  rowHref,
  searchPlaceholder = "Search",
  pageSize = 12,
  exportName,
  empty = "No records match.",
  toolbar,
  initialFilters,
}: {
  rows: T[];
  columns: Column<T>[];
  filters?: Filter<T>[];
  rowHref?: (row: T) => string;
  searchPlaceholder?: string;
  pageSize?: number;
  exportName?: string;
  empty?: string;
  toolbar?: React.ReactNode;
  initialFilters?: Record<string, string>;
}) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Record<string, string>>(initialFilters ?? {});
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let r = rows;
    for (const flt of filters) {
      const v = f[flt.key];
      if (v) r = r.filter((row) => flt.match(row, v));
    }
    if (q.trim()) {
      const needle = q.toLowerCase();
      r = r.filter((row) => columns.some((c) => String(c.value?.(row) ?? "").toLowerCase().includes(needle)));
    }
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.value) r = [...r].sort((a, b) => (col.value!(a) > col.value!(b) ? 1 : -1) * sort.dir);
    }
    return r;
  }, [rows, filters, f, q, sort, columns]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const slice = filtered.slice(cur * pageSize, cur * pageSize + pageSize);

  const exportCsv = () => {
    const cols = columns.filter((c) => c.value);
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.map((c) => esc(c.header)).join(","), ...filtered.map((r) => cols.map((c) => esc(c.value!(r))).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportName ?? "export"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border border-rule bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-rule p-3">
        <label className="relative min-w-[200px] flex-1">
          <span className="sr-only">{searchPlaceholder}</span>
          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" strokeWidth={1.5} />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder={searchPlaceholder}
            className="h-9 w-full rounded-xs border border-rule-strong pl-9 pr-3 text-[14px] outline-none focus:border-ink"
          />
        </label>
        {filters.map((flt) => (
          <label key={flt.key} className="flex items-center gap-2 text-[13px]">
            <span className="text-muted">{flt.label}</span>
            <select
              value={f[flt.key] ?? ""}
              onChange={(e) => {
                setF({ ...f, [flt.key]: e.target.value });
                setPage(0);
              }}
              className="h-9 rounded-xs border border-rule-strong bg-white px-2 text-[13px] outline-none focus:border-ink"
            >
              <option value="">All</option>
              {flt.options.map((o) => (
                <option key={o} value={o}>
                  {statusLabel(o)}
                </option>
              ))}
            </select>
          </label>
        ))}
        {toolbar}
        {exportName && (
          <Btn variant="outline" size="sm" onClick={exportCsv} className="h-9">
            <Download className="size-3.5" /> CSV
          </Btn>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[14px]">
          <thead>
            <tr className="border-b border-rule bg-paper/60 text-[12px] uppercase tracking-[0.08em] text-subtle">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("whitespace-nowrap px-4 py-2.5 font-medium", c.className)}>
                  {c.sortable && c.value ? (
                    <button type="button" className="inline-flex items-center gap-1 uppercase hover:text-ink" onClick={() => setSort(sort?.key === c.key ? { key: c.key, dir: (sort.dir * -1) as 1 | -1 } : { key: c.key, dir: 1 })}>
                      {c.header} {sort?.key === c.key ? (sort.dir === 1 ? "↑" : "↓") : ""}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-muted">
                  {empty}
                </td>
              </tr>
            ) : (
              slice.map((row, i) => (
                <tr key={i} className="group border-b border-rule last:border-b-0 hover:bg-paper/70">
                  {columns.map((c, ci) => (
                    <td key={c.key} className={cn("px-4 py-3 align-top", c.className)}>
                      {ci === 0 && rowHref ? (
                        <Link href={rowHref(row)} className="font-medium text-ink hover:text-primary hover:underline">
                          {c.cell(row)}
                        </Link>
                      ) : (
                        c.cell(row)
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-rule px-4 py-2.5 text-[13px] text-muted">
        <span className="tabular">
          {filtered.length === 0 ? 0 : cur * pageSize + 1}–{Math.min(filtered.length, (cur + 1) * pageSize)} of {filtered.length}
        </span>
        <span className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" disabled={cur === 0} onClick={() => setPage(cur - 1)} className="grid size-8 place-items-center hover:bg-paper disabled:opacity-30">
            <ChevronLeft className="size-4" />
          </button>
          <span className="tabular">
            {cur + 1} / {pages}
          </span>
          <button type="button" aria-label="Next page" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} className="grid size-8 place-items-center hover:bg-paper disabled:opacity-30">
            <ChevronRight className="size-4" />
          </button>
        </span>
      </div>
    </div>
  );
}

/** Simple tabs bar (links or buttons). */
export function TabBar({ tabs, active, onChange }: { tabs: { id: string; label: string; count?: number }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="mb-6 flex gap-6 overflow-x-auto border-b border-rule">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={active === t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={cn("relative whitespace-nowrap pb-3 text-[14px] font-medium transition-colors", active === t.id ? "text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-primary" : "text-muted hover:text-ink")}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 text-[12px] text-subtle tabular">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
