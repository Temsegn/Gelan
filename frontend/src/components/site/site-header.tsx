"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, ChevronLeft, ChevronRight, Menu, Phone, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";

export interface ResolvedNavItem {
  id: string;
  label: string;
  href: string;
  secondary?: boolean;
  utility?: boolean;
  groups: { title: string; links: { label: string; href: string; desc?: string }[] }[];
  featured?: { title: string; body: string; href: string; image: string; brief: string; available: boolean };
}

export interface HeaderStrings {
  siteName: string;
  skip: string;
  search: string;
  searchPlaceholder: string;
  investorPortal: string;
  tenantPortal: string;
  employeePortal: string;
  helpdesk: string;
  contact: string;
  menu: string;
  close: string;
  back: string;
  language: string;
  placeholderPhoto: string;
  phone: string;
}

const OPEN_DELAY = 120;
const CLOSE_DELAY = 160;

export function SiteHeader({ nav, t }: { nav: ResolvedNavItem[]; t: HeaderStrings }) {
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const headerRef = useRef<HTMLElement>(null);

  const clear = () => timer.current && clearTimeout(timer.current);
  const openWithIntent = (id: string) => {
    clear();
    timer.current = setTimeout(() => setOpenId(id), openId ? 0 : OPEN_DELAY);
  };
  const closeWithIntent = () => {
    clear();
    timer.current = setTimeout(() => setOpenId(null), CLOSE_DELAY);
  };

  // Close on route change
  useEffect(() => setOpenId(null), [pathname]);

  // Homepage: the header floats transparent over the cinematic hero, then settles into a solid bar.
  const isHome = pathname === "/";
  const [overHero, setOverHero] = useState(isHome);

  // Compact on scroll
  useEffect(() => {
    const onScroll = () => {
      setCompact(window.scrollY > 24);
      setOverHero(isHome && window.scrollY < window.innerHeight * 0.82);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  // Esc + ⌘K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openId) {
        const idx = nav.findIndex((n) => n.id === openId);
        setOpenId(null);
        triggers.current[idx]?.focus();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId, nav]);

  // Click outside
  useEffect(() => {
    if (!openId) return;
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openId]);

  const onTriggerKey = useCallback(
    (e: React.KeyboardEvent, i: number) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const next = (i + (e.key === "ArrowRight" ? 1 : -1) + nav.length) % nav.length;
        triggers.current[next]?.focus();
        if (openId) setOpenId(nav[next].id);
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setOpenId(nav[i].id);
        requestAnimationFrame(() => {
          document.querySelector<HTMLAnchorElement>(`#mega-${nav[i].id} a`)?.focus();
        });
      }
    },
    [nav, openId],
  );

  const active = nav.find((n) => n.id === openId);
  const light = overHero && !openId;

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t.skip}
      </a>

      <div className={cn(isHome ? "fixed inset-x-0 top-0 z-50" : "contents")}>
      {/* Utility bar */}
      <div
        className={cn(
          "hidden overflow-hidden text-[13px] text-white/75 transition-[height,background-color] duration-500 ease-[var(--ease-gg)] md:block",
          isHome ? (compact ? "h-0" : "h-9") : "h-9",
          light ? "border-b border-white/15 bg-transparent" : "bg-primary-deep",
        )}
      >
        <div className="container-gg flex h-9 items-center justify-end gap-7">
          <a href={`tel:${t.phone.replace(/\s/g, "")}`} className="mr-auto inline-flex items-center gap-2 hover:text-white">
            <Phone aria-hidden className="size-3.5" strokeWidth={1.5} />
            <span className="tabular">{t.phone}</span>
          </a>
          {nav
            .filter((i) => i.secondary)
            .map((i) => (
              <Link key={i.id} href={i.href} className="hover:text-white">
                {i.label}
              </Link>
            ))}
          <Link href="/contact" className="hover:text-white">{t.contact}</Link>
          <Link href="/helpdesk" className="hover:text-white">{t.helpdesk}</Link>
          <Link href="/portal/employee" className="hover:text-white">{t.employeePortal}</Link>
          <span aria-hidden className="h-3.5 w-px bg-white/20" />
          <LanguageSwitcher label={t.language} className="hover:text-white" />
        </div>
      </div>

      <header
        ref={headerRef}
        data-overlay={light || undefined}
        className={cn(
          "z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ease-[var(--ease-gg)]",
          isHome ? "relative" : "sticky top-0",
          light ? "border-white/15 bg-transparent" : "border-rule bg-white",
        )}
        onPointerLeave={(e) => e.pointerType === "mouse" && closeWithIntent()}
        onPointerEnter={clear}
      >
        <div
          className={cn(
            "container-gg flex items-center gap-6 transition-[height] duration-200 ease-[var(--ease-gg)]",
            compact ? "h-16" : "h-20",
          )}
        >
          <Link href="/" aria-label={t.siteName} className="shrink-0">
            <Logo name={t.siteName} compact={compact} light={light} />
          </Link>

          <nav aria-label="Main" className="hidden h-full min-w-0 flex-1 min-[1360px]:block">
            <ul className="flex h-full items-stretch justify-center">
              {nav.map((item, i) => {
                const isOpen = openId === item.id;
                const isCurrent = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <li key={item.id} className={cn("flex", item.secondary && "hidden", item.utility && "hidden")}>
                    <button
                      ref={(el) => {
                        triggers.current[i] = el;
                      }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`mega-${item.id}`}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && openWithIntent(item.id)}
                      onKeyDown={(e) => onTriggerKey(e, i)}
                      className={cn(
                        "relative flex items-center gap-1 whitespace-nowrap px-2.5 text-[14px] font-medium transition-colors",
                        "after:absolute after:inset-x-2.5 after:bottom-0 after:h-[2px] after:origin-left after:scale-x-0 after:transition-transform after:duration-300",
                        light ? "text-white/90 hover:text-white after:bg-accent" : "text-ink after:bg-leaf",
                        (isOpen || isCurrent) && !light && "text-primary",
                        (isOpen || isCurrent) && "after:scale-x-100",
                      )}
                    >
                      {item.label}
                      <ChevronDown
                        aria-hidden
                        strokeWidth={1.5}
                        className={cn("size-3.5 transition-transform duration-200", light ? "text-white/60" : "text-subtle", isOpen && "rotate-180")}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-4 min-[1360px]:ml-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={`${t.search} (Ctrl+K)`}
              className={cn("grid size-10 place-items-center", light ? "text-white hover:text-accent" : "text-ink hover:text-primary")}
            >
              <Search aria-hidden className="size-[18px]" strokeWidth={1.5} />
            </button>
            <Link href="/portal/tenant" className={cn("link-draw hidden whitespace-nowrap pb-0.5 text-[15px] font-medium min-[1700px]:inline", light ? "text-white" : "text-ink")}>
              {t.tenantPortal}
            </Link>
            <Button asChild size="sm" variant={light ? "accent" : "primary"} className="hidden h-10 md:inline-flex">
              <Link href="/portal/investor">
                {t.investorPortal} <span aria-hidden className="arrow">→</span>
              </Link>
            </Button>
            <MobileMenu nav={nav} t={t} light={light} />
          </div>
        </div>

        {/* Mega-menu panel */}
        {nav.map((item) => (
          <div
            key={item.id}
            id={`mega-${item.id}`}
            role="region"
            aria-label={item.label}
            hidden={openId !== item.id}
            className="absolute inset-x-0 top-full hidden border-b border-t border-rule bg-white shadow-float min-[1360px]:block"
          >
            {openId === item.id && <MegaPanel item={item} placeholderLabel={t.placeholderPhoto} />}
          </div>
        ))}
        {active && <div aria-hidden className="fixed inset-x-0 bottom-0 top-full -z-10 hidden bg-ink/20 min-[1360px]:block" />}
      </header>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} t={t} />
    </>
  );
}

function MegaPanel({ item, placeholderLabel }: { item: ResolvedNavItem; placeholderLabel: string }) {
  const cols = item.groups.length;
  return (
    <div className="container-gg grid grid-cols-12 gap-10 py-10 motion-safe:animate-[megaIn_180ms_var(--ease-gg)]">
      <div className="col-span-3 border-r border-rule pr-10">
        <p className="eyebrow">{item.label}</p>
        <Link href={item.href} className="arrow-nudge mt-4 inline-flex items-center gap-2 font-serif text-[24px] font-semibold leading-tight text-ink hover:text-primary">
          {item.label}
          <span aria-hidden className="arrow text-[18px]">→</span>
        </Link>
      </div>
      <div className={cn("grid gap-10", item.featured ? "col-span-6" : "col-span-9", cols >= 3 ? "grid-cols-3" : "grid-cols-2")}>
        {item.groups.map((g, gi) => (
          <div key={gi}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-subtle">{g.title}</p>
            <ul className="mt-4 space-y-0.5">
              {g.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="group/link block py-1.5 outline-none focus-visible:bg-paper">
                    <span className="link-draw pb-px text-[15px] text-ink group-hover/link:text-primary">{l.label}</span>
                    {l.desc && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{l.desc}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {item.featured && (
        <Link href={item.featured.href} className="group col-span-3 block">
          <Photo
            src={item.featured.image}
            alt={item.featured.title}
            brief={item.featured.brief}
            available={item.featured.available}
            ratio="3/2"
            sizes="320px"
            placeholderLabel={placeholderLabel}
          />
          <p className="mt-4 font-serif text-[18px] font-semibold leading-snug text-ink group-hover:text-primary">{item.featured.title}</p>
          <p className="mt-1 text-[14px] leading-snug text-muted">{item.featured.body}</p>
        </Link>
      )}
    </div>
  );
}

function MobileMenu({ nav, t, light }: { nav: ResolvedNavItem[]; t: HeaderStrings; light?: boolean }) {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<ResolvedNavItem | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    setOpen(false);
    setLevel(null);
  }, [pathname]);

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) setLevel(null); }}>
      <Dialog.Trigger aria-label={t.menu} className={cn("grid size-10 place-items-center min-[1360px]:hidden", light ? "text-white" : "text-ink")}>
        <Menu aria-hidden className="size-6" strokeWidth={1.5} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content className="fixed inset-0 z-[70] flex flex-col bg-white min-[1360px]:hidden" aria-describedby={undefined}>
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-rule px-6">
            {level ? (
              <button type="button" onClick={() => setLevel(null)} className="inline-flex items-center gap-1 text-[15px] font-medium">
                <ChevronLeft aria-hidden className="size-4" strokeWidth={1.5} /> {t.back}
              </button>
            ) : (
              <Logo name={t.siteName} compact />
            )}
            <Dialog.Title className="sr-only">{t.menu}</Dialog.Title>
            <Dialog.Close aria-label={t.close} className="grid size-10 place-items-center">
              <X aria-hidden className="size-6" strokeWidth={1.5} />
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {!level ? (
              <ul>
                {nav.map((item) => (
                  <li key={item.id} className="border-b border-rule">
                    <button type="button" onClick={() => setLevel(item)} className="flex w-full items-center justify-between py-4 text-left font-serif text-[22px] font-semibold">
                      {item.label}
                      <ChevronRight aria-hidden className="size-5 text-subtle" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div>
                <Link href={level.href} className="arrow-nudge flex items-center gap-2 py-3 font-serif text-[26px] font-semibold text-primary">
                  {level.label} <span aria-hidden className="arrow">→</span>
                </Link>
                {level.groups.map((g, gi) => (
                  <div key={gi} className="mt-6">
                    {g.title.trim() && <p className="eyebrow">{g.title}</p>}
                    <ul className="mt-2">
                      {g.links.map((l) => (
                        <li key={l.href + l.label} className="border-b border-rule">
                          <Link href={l.href} className="block py-3 text-[16px]">{l.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="shrink-0 space-y-3 border-t border-rule bg-paper px-6 py-5">
            <div className="grid grid-cols-2 gap-3">
              <Button asChild size="md"><Link href="/portal/investor">{t.investorPortal}</Link></Button>
              <Button asChild size="md" variant="outline"><Link href="/portal/tenant">{t.tenantPortal}</Link></Button>
            </div>
            <div className="flex items-center justify-between text-[14px] text-muted">
              <Link href="/helpdesk">{t.helpdesk}</Link>
              <Link href="/portal/employee">{t.employeePortal}</Link>
              <LanguageSwitcher label={t.language} align="end" />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function SearchDialog({ open, onOpenChange, t }: { open: boolean; onOpenChange: (o: boolean) => void; t: HeaderStrings }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[12vh] z-[81] w-[min(680px,calc(100vw-32px))] -translate-x-1/2 border border-rule bg-white shadow-float"
        >
          <Dialog.Title className="sr-only">{t.search}</Dialog.Title>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) return;
              onOpenChange(false);
              router.push({ pathname: "/search", query: { q } });
            }}
            className="flex items-center gap-3 border-b border-rule px-5"
          >
            <Search aria-hidden className="size-5 text-subtle" strokeWidth={1.5} />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.search}
              className="h-16 flex-1 bg-transparent text-[18px] outline-none placeholder:text-subtle"
            />
            <kbd className="border border-rule px-1.5 py-0.5 text-[11px] text-subtle">Esc</kbd>
          </form>
          <div className="px-5 py-4 text-[14px] text-muted">
            <p className="eyebrow mb-3">Quick links</p>
            <ul className="grid grid-cols-2 gap-y-2">
              {[
                ["Available factory sheds", "/investment/sheds"],
                ["Submit an investment inquiry", "/investment/inquiry"],
                ["Track an application", "/track"],
                ["Tenders and procurement", "/media/tenders"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} onClick={() => onOpenChange(false)} className="link-draw text-ink hover:text-primary">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
