"use client";

/**
 * Platform kit — drawers, confirmation, menus, segmented controls and tooltips.
 * Behaviour comes from Radix; the look is the platform's own (hairline borders, 4px radius, one pop shadow).
 */
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, Lock, X } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const EASE_APP = [0.2, 0.8, 0.2, 1] as const;

/* ---------------- Drawer (side panel) ---------------- */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  width = 520,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-[80] bg-[#101814]/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={description ? undefined : undefined}>
              <motion.aside
                className="app-scope fixed inset-y-0 right-0 z-[81] flex w-full flex-col border-l border-rule bg-white shadow-[var(--shadow-pop)] outline-none"
                style={{ maxWidth: width }}
                initial={reduce ? { opacity: 0 } : { x: 32, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { x: 32, opacity: 0 }}
                transition={{ duration: 0.22, ease: EASE_APP }}
              >
                <header className="flex items-start justify-between gap-4 border-b border-rule px-6 py-4">
                  <div className="min-w-0">
                    <Dialog.Title className="text-[16px] font-semibold leading-snug">{title}</Dialog.Title>
                    {description ? <Dialog.Description className="mt-0.5 text-[13px] text-muted">{description}</Dialog.Description> : <Dialog.Description className="sr-only">Details</Dialog.Description>}
                  </div>
                  <Dialog.Close aria-label="Close panel" className="grid size-8 shrink-0 place-items-center rounded-md text-muted hover:bg-paper hover:text-ink">
                    <X className="size-4" />
                  </Dialog.Close>
                </header>
                <div className="scroll-thin flex-1 overflow-y-auto px-6 py-5">{children}</div>
                {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-rule px-6 py-3">{footer}</footer>}
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/* ---------------- Confirmation ---------------- */
interface ConfirmOptions {
  title: string;
  body?: React.ReactNode;
  confirmLabel?: string;
  tone?: "danger" | "primary";
}
type ConfirmFn = (o: ConfirmOptions) => Promise<boolean>;
const ConfirmCtx = createContext<ConfirmFn | null>(null);

/** Provides `useConfirm()` — an awaitable confirmation dialog for destructive or approval actions. */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<(v: boolean) => void>(undefined);
  const confirm = useCallback<ConfirmFn>((o) => {
    setOpts(o);
    return new Promise<boolean>((res) => {
      resolver.current = res;
    });
  }, []);
  const close = (v: boolean) => {
    resolver.current?.(v);
    setOpts(null);
  };
  const danger = opts?.tone !== "primary";
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Dialog.Root open={!!opts} onOpenChange={(o) => !o && close(false)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-[#101814]/35" />
          <Dialog.Content role="alertdialog" className="app-scope fixed left-1/2 top-1/2 z-[91] w-[calc(100vw-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] p-6 shadow-[var(--shadow-pop)]">
            <div className="flex gap-4">
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", danger ? "bg-danger/10 text-danger" : "bg-primary-tint text-primary")}>
                <AlertTriangle className="size-[18px]" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <Dialog.Title className="text-[15px] font-semibold">{opts?.title}</Dialog.Title>
                <Dialog.Description asChild>
                  <div className="mt-1 text-[13.5px] text-muted">{opts?.body}</div>
                </Dialog.Description>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => close(false)} className="h-9 rounded-md border border-rule-strong bg-white px-3.5 text-[13.5px] font-medium hover:bg-paper">
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => close(true)}
                className={cn("h-9 rounded-md px-3.5 text-[13.5px] font-medium text-white", danger ? "bg-danger hover:bg-[#931c13]" : "bg-primary hover:bg-primary-deep")}
              >
                {opts?.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </ConfirmCtx.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const c = useContext(ConfirmCtx);
  // Outside the provider (public pages) fall back to the browser dialog.
  return c ?? (async (o) => window.confirm(o.title));
}

/* ---------------- Segmented control ---------------- */
export function Segmented<T extends string>({ value, onChange, options, label, size = "md" }: { value: T; onChange: (v: T) => void; options: { id: T; label: React.ReactNode }[]; label: string; size?: "sm" | "md" }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-[#e9edeb] p-0.5">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={cn("relative rounded-md font-medium transition-colors", size === "sm" ? "h-6 px-2.5 text-[12px]" : "h-8 px-3 text-[13px]", on ? "text-ink" : "text-muted hover:text-ink")}
          >
            {on && <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-md bg-white shadow-[0_1px_2px_rgb(16_24_20/0.12)]" transition={{ duration: 0.2, ease: EASE_APP }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Tooltip (CSS, no portal) ---------------- */
export function Tip({ label, side = "right", children, disabled }: { label: string; side?: "right" | "top" | "bottom"; children: React.ReactNode; disabled?: boolean }) {
  if (disabled) return <>{children}</>;
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-[70] whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[12px] font-medium text-white opacity-0 shadow-[var(--shadow-pop)] transition-opacity duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100",
          side === "right" && "left-full top-1/2 ml-2.5 -translate-y-1/2",
          side === "top" && "bottom-full left-1/2 mb-2 -translate-x-1/2",
          side === "bottom" && "left-1/2 top-full mt-2 -translate-x-1/2",
        )}
      >
        {label}
      </span>
    </span>
  );
}

/* ---------------- Dropdown menu ---------------- */
export function Menu({ trigger, children, align = "end", width = 200, label }: { trigger: React.ReactNode; children: React.ReactNode; align?: "start" | "end"; width?: number; label?: string }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild aria-label={label}>
        {trigger}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={6}
          style={{ minWidth: width }}
          className="app-scope z-[75] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] p-1 text-[13.5px] shadow-[var(--shadow-pop)] data-[state=open]:animate-[menuIn_140ms_ease-out]"
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
export function MenuItem({ children, onSelect, href, danger, disabled }: { children: React.ReactNode; onSelect?: () => void; href?: string; danger?: boolean; disabled?: boolean }) {
  const cls = cn("flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-paper", danger && "text-danger");
  if (href)
    return (
      <DropdownMenu.Item asChild disabled={disabled}>
        <Link href={href} className={cls}>
          {children}
        </Link>
      </DropdownMenu.Item>
    );
  return (
    <DropdownMenu.Item onSelect={onSelect} disabled={disabled} className={cls}>
      {children}
    </DropdownMenu.Item>
  );
}
export const MenuSep = () => <DropdownMenu.Separator className="my-1 h-px bg-rule" />;
export const MenuLabel = ({ children }: { children: React.ReactNode }) => <DropdownMenu.Label className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">{children}</DropdownMenu.Label>;
export function MenuCheck({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <DropdownMenu.CheckboxItem
      checked={checked}
      onCheckedChange={(v) => onChange(!!v)}
      onSelect={(e) => e.preventDefault()}
      className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 outline-none data-[highlighted]:bg-paper"
    >
      <span className={cn("grid size-4 place-items-center rounded border", checked ? "border-primary bg-primary text-white" : "border-rule-strong bg-white")}>
        {checked && (
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
            <path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
      </span>
      {children}
    </DropdownMenu.CheckboxItem>
  );
}

/* ---------------- Permission-denied state ---------------- */
export function Denied({ title = "You don't have access to this", body, back = "/admin" }: { title?: string; body: React.ReactNode; back?: string }) {
  return (
    <section role="alert" className="mx-auto mt-10 max-w-[520px] rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] px-8 py-10 text-center">
      <span className="mx-auto grid size-10 place-items-center rounded-full bg-paper text-muted">
        <Lock className="size-[18px]" strokeWidth={1.75} />
      </span>
      <h1 className="mt-4 text-[18px] font-semibold">{title}</h1>
      <div className="mx-auto mt-2 max-w-[42ch] text-[13.5px] text-muted">{body}</div>
      <Link href={back} className="mt-6 inline-flex h-9 items-center rounded-md border border-rule-strong px-3.5 text-[13.5px] font-medium hover:bg-paper">
        Back to dashboard
      </Link>
    </section>
  );
}
