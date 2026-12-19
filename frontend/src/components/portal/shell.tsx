"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, ChevronDown, ChevronRight, CornerDownLeft, ExternalLink, FileText, Globe, LogOut, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, Search, User, Users, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Toaster } from "sonner";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { ConfirmProvider, Denied, EASE_APP, Tip } from "@/components/app/kit";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { Logo } from "@/components/site/logo";
import { canWith, caseVisible, modulesFor, moduleForPath } from "@/lib/auth/access";
import { demoUsers, roleLabels, type DemoUser } from "@/lib/auth/roles";
import { signOut } from "@/lib/auth/session";
import { caseKinds, helpdeskKinds, isClosed, tenantServiceKinds } from "@/lib/cases";
import { caseHref, markNotificationsRead, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import { tenants } from "@/mocks/data/content";
import { utilityStatus, type DemoDB } from "@/mocks/data/portal";
import { adminNavFor, portalNames, portalNav, type PortalId, type SideGroup, type SideLink } from "./nav-config";
import { SessionProvider } from "./session";
import { fmtAgo } from "./ui";

/* ───────────────────────── data helpers ───────────────────────── */

function badgeCounts(db: DemoDB | null, user: DemoUser): Record<string, number> {
  if (!db) return {};
  const open = db.cases.filter((c) => !isClosed(c));
  return {
    unread: db.notifications.filter((n) => n.userId === user.id && !n.read).length,
    "investor-action": db.cases.filter((c) => c.ownerId === user.id && c.status === "documents-requested").length,
    "tenant-open": open.filter((c) => c.ownerId === user.id).length,
    "supplier-new": db.cases.filter((c) => c.counterpartId === user.id && (c.status === "new" || c.status === "pending")).length,
    "inv-app": open.filter((c) => c.kind === "investment-application" && c.status !== "draft").length,
    "inv-inq": open.filter((c) => c.kind === "investment-inquiry").length,
    "tenant-q": open.filter((c) => tenantServiceKinds.includes(c.kind) && c.kind !== "profile-update").length,
    "profile-q": open.filter((c) => c.kind === "profile-update").length,
    tickets: open.filter((c) => helpdeskKinds.includes(c.kind)).length,
    "products-q": db.products.filter((p) => p.status === "pending").length,
    "cms-review": db.content.filter((c) => c.status === "in-review").length,
    "leave-q": open.filter((c) => c.kind === "leave").length,
    "infra-alerts": utilityStatus.filter((u) => u.status !== "operational").length,
  };
}

function useActive(nav: SideGroup[]) {
  const pathname = usePathname();
  const search = useSearchParams();
  return useMemo(() => {
    const score = (href: string, exact?: boolean) => {
      const [path, qs] = href.split("?");
      const hit = exact ? pathname === path : pathname === path || pathname.startsWith(path + "/");
      if (!hit) return -1;
      let sc = path.length * 2;
      if (qs) {
        const [k, v] = qs.split("=");
        if (search.get(k) !== v) return -1;
        sc += 1;
      }
      return sc;
    };
    let best: { group: SideGroup; link: SideLink; s: number } | null = null;
    for (const g of nav)
      for (const l of g.links) {
        const s = score(l.href, l.exact);
        if (s > (best?.s ?? -1)) best = { group: g, link: l, s };
      }
    return best;
  }, [nav, pathname, search]);
}

/* ───────────────────────── shell ───────────────────────── */

const COLLAPSE_KEY = "gg-sidebar-collapsed";

export function PortalShell({ portal, user, children }: { portal: PortalId; user: DemoUser; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const db = useDB();
  const counts = useMemo(() => badgeCounts(db, user), [db, user]);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  // Back office: the sidebar and page access follow the permission matrix the System Administrator manages.
  const modules = useMemo(() => modulesFor(db, user.role), [db, user.role]);
  const navItems = useMemo(() => (portal === "admin" ? adminNavFor(user.role, db ? modules : undefined) : portalNav[portal]), [portal, user.role, db, modules]);
  const account = db?.users.find((u) => u.id === user.id);
  const suspended = account ? !account.active : false;
  const needed = portal === "admin" ? moduleForPath(pathname) : null;
  const blocked = !!db && !!needed && !modules.includes(needed);
  const topNav = portal === "employee";

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      return !c;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const content = suspended ? (
    <Denied title="Account suspended" body="This account has been suspended by the System Administrator. Sign out and contact the ICT office to restore access." />
  ) : blocked ? (
    <Denied body={<>Your role ({roleLabels[user.role]}) does not include this module. Ask the System Administrator to grant it in Roles &amp; permissions.</>} back={portal === "admin" ? "/admin" : `/portal/${portal}`} />
  ) : (
    children
  );

  return (
    <SessionProvider user={user}>
      <ConfirmProvider>
        <div className="app-scope app-canvas min-h-screen">
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:shadow-[var(--shadow-pop)]">
            Skip to content
          </a>
          <div className="flex">
            {!topNav && (
              <motion.aside
                initial={false}
                animate={{ width: collapsed ? 68 : 256 }}
                transition={{ duration: reduce ? 0 : 0.22, ease: EASE_APP }}
                className="app-side sticky top-0 hidden h-screen shrink-0 lg:block print:hidden"
              >
                <Sidebar portal={portal} nav={navItems} counts={counts} collapsed={collapsed} onNavigate={() => undefined} />
              </motion.aside>
            )}
            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <AnimatePresence>
                {mobileOpen && (
                  <Dialog.Portal forceMount>
                    <Dialog.Overlay asChild forceMount>
                      <motion.div className="fixed inset-0 z-[70] bg-[#101814]/35 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                    </Dialog.Overlay>
                    <Dialog.Content asChild forceMount aria-describedby={undefined}>
                      <motion.div
                        className="app-scope app-side fixed inset-y-0 left-0 z-[71] w-[284px] shadow-[var(--shadow-pop)] lg:hidden"
                        initial={{ x: -284 }}
                        animate={{ x: 0 }}
                        exit={{ x: -284 }}
                        transition={{ duration: reduce ? 0 : 0.22, ease: EASE_APP }}
                      >
                        <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                        <Dialog.Close aria-label="Close navigation" className="absolute right-3 top-4 z-10 grid size-8 place-items-center rounded-md text-muted hover:bg-paper">
                          <X className="size-4" />
                        </Dialog.Close>
                        <Sidebar portal={portal} nav={navItems} counts={counts} collapsed={false} onNavigate={() => setMobileOpen(false)} />
                      </motion.div>
                    </Dialog.Content>
                  </Dialog.Portal>
                )}
              </AnimatePresence>
            </Dialog.Root>

            <div className="flex min-w-0 flex-1 flex-col">
              <TopBar
                user={user}
                portal={portal}
                nav={navItems}
                onMenu={() => setMobileOpen(true)}
                onCollapse={toggleCollapsed}
                collapsed={collapsed}
                onSearch={() => setSearchOpen(true)}
                unread={counts.unread ?? 0}
                topNav={topNav}
              />
              {topNav && <TopNav nav={navItems} counts={counts} />}
              <main id="main" className={cn("mx-auto w-full flex-1 px-4 py-6 md:px-6 lg:px-8 lg:py-7", topNav ? "max-w-[1200px]" : "max-w-[1480px]")}>
                <motion.div key={pathname} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: EASE_APP }}>
                  {content}
                </motion.div>
              </main>
            </div>
          </div>
          <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} portal={portal} nav={navItems} user={user} />
          <IdleGuard />
        </div>
        <Toaster position="bottom-right" toastOptions={{ className: "app-scope", style: { borderRadius: 6, fontSize: 13.5 } }} />
      </ConfirmProvider>
    </SessionProvider>
  );
}

/* ───────────────────────── sidebar ───────────────────────── */

function Sidebar({ portal, nav, counts, collapsed, onNavigate }: { portal: PortalId; nav: SideGroup[]; counts: Record<string, number>; collapsed: boolean; onNavigate: () => void }) {
  const active = useActive(nav);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const home = portal === "admin" ? "/admin" : `/portal/${portal}`;

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-14 shrink-0 items-center border-b border-rule", collapsed ? "justify-center px-2" : "px-4")}>
        <Link href={home} onClick={onNavigate} aria-label="Gelan Gura Industrial Park — home" className="min-w-0">
          {collapsed ? <span className="grid size-8 place-items-center rounded-lg bg-white text-[12px] font-bold tracking-tight text-[#0f3b2a]">GG</span> : <Logo name="Gelan Gura Industrial Park" compact light />}
        </Link>
      </div>
      {!collapsed && (
        <p className="px-5 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">{portalNames[portal]}</p>
      )}
      <nav aria-label={portalNames[portal]} className={cn("scroll-thin flex-1 overflow-y-auto overflow-x-hidden pb-4", collapsed ? "px-2 pt-3" : "px-3 pt-1")}>
        {nav.map((g, gi) => {
          const key = g.title ?? String(gi);
          const groupActive = active?.group === g;
          const single = g.links.length === 1;
          const isOpen = !closed.has(key) || groupActive;
          const groupCount = g.links.reduce((s, l) => s + (l.badge ? counts[l.badge] ?? 0 : 0), 0);
          const Icon = g.icon;
          const sectionBreak = g.section && gi > 0 && g.section !== nav[gi - 1]?.section;

          if (collapsed) {
            return (
              <div key={key} className={cn(sectionBreak && "mt-2 border-t border-rule pt-2")}>
                <Tip label={single ? g.links[0].label : g.title ?? g.links[0].label}>
                  <Link
                    href={g.links[0].href}
                    onClick={onNavigate}
                    aria-label={g.title ?? g.links[0].label}
                    aria-current={groupActive ? "page" : undefined}
                    className={cn("relative mb-0.5 grid size-11 place-items-center rounded-lg", groupActive ? "bg-primary-tint text-primary" : "text-ink-soft hover:bg-paper hover:text-ink")}
                  >
                    {Icon ? <Icon className="size-[18px]" strokeWidth={1.75} /> : <span className="text-[12px] font-semibold">{(g.title ?? g.links[0].label).slice(0, 2)}</span>}
                    {groupCount > 0 && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" aria-label={`${groupCount} pending`} />}
                  </Link>
                </Tip>
              </div>
            );
          }

          return (
            <div key={key} className={cn(gi > 0 && "mt-0.5")}>
              {sectionBreak && (
                <p className="mb-1 mt-4 border-t border-rule px-2 pt-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">{g.section}</p>
              )}
              {single ? (
                <NavLink link={g.links[0]} label={single && g.title && g.links[0].label.length < g.title.length ? g.links[0].label : g.links[0].label} icon={Icon} active={active?.link === g.links[0]} count={g.links[0].badge ? counts[g.links[0].badge] : 0} onNavigate={onNavigate} />
              ) : (
                <>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      const n = new Set(closed);
                      if (isOpen) n.add(key);
                      else n.delete(key);
                      setClosed(n);
                    }}
                    className={cn("flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13.5px] font-medium", groupActive ? "text-ink" : "text-ink-soft hover:bg-paper hover:text-ink")}
                  >
                    {Icon && <Icon className={cn("size-[17px] shrink-0", groupActive ? "text-primary" : "text-muted")} strokeWidth={1.75} />}
                    <span className="flex-1 truncate">{g.title}</span>
                    {!isOpen && groupCount > 0 && <Count n={groupCount} />}
                    <ChevronDown className={cn("size-3.5 shrink-0 text-subtle transition-transform duration-200", !isOpen && "-rotate-90")} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18, ease: EASE_APP }} className="relative ml-[19px] overflow-hidden border-l border-rule pl-2">
                        {g.links.map((l) => (
                          <li key={l.href}>
                            <NavLink link={l} active={active?.link === l} count={l.badge ? counts[l.badge] : 0} onNavigate={onNavigate} nested />
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          );
        })}
      </nav>
      <div className={cn("shrink-0 border-t border-rule py-2", collapsed ? "px-2" : "px-3")}>
        <Tip label="Public website" disabled={!collapsed}>
          <Link href="/" target="_blank" className={cn("flex h-9 items-center gap-2.5 rounded-lg text-[13px] text-muted hover:bg-paper hover:text-ink", collapsed ? "w-11 justify-center" : "px-2.5")}>
            <Globe className="size-[17px]" strokeWidth={1.75} />
            {!collapsed && (
              <>
                <span className="flex-1">Public website</span>
                <ExternalLink className="size-3.5" />
              </>
            )}
          </Link>
        </Tip>
      </div>
    </div>
  );
}

function Count({ n, tone = "muted" }: { n: number; tone?: "muted" | "primary" }) {
  return (
    <motion.span key={n} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn("num min-w-5 rounded-md px-1.5 text-center text-[11px] font-semibold leading-5", tone === "primary" ? "bg-primary text-[var(--count-fg,#fff)]" : "bg-paper text-ink-soft")}>
      {n}
    </motion.span>
  );
}

function NavLink({ link, active, count, onNavigate, icon: Icon, nested, label }: { link: SideLink; active: boolean; count?: number; onNavigate: () => void; icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; nested?: boolean; label?: string }) {
  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-2.5 rounded-lg text-[13.5px]",
        nested ? "h-8 px-2.5" : "h-9 px-2.5 font-medium",
        active ? "bg-primary-tint font-medium text-primary" : "text-ink-soft hover:bg-paper hover:text-ink",
      )}
    >
      {active && nested && <motion.span layoutId="nav-active" className="absolute -left-[9px] top-1.5 bottom-1.5 w-[2px] rounded-full bg-primary" transition={{ duration: 0.2, ease: EASE_APP }} />}
      {Icon && <Icon className={cn("size-[17px] shrink-0", active ? "text-primary" : "text-muted")} strokeWidth={1.75} />}
      <span className="flex-1 truncate">{label ?? link.label}</span>
      {!!count && count > 0 && <Count n={count} tone={active ? "primary" : "muted"} />}
    </Link>
  );
}

/* ───────────────────────── employee top navigation ───────────────────────── */

function TopNav({ nav, counts }: { nav: SideGroup[]; counts: Record<string, number> }) {
  const active = useActive(nav);
  const links = nav.flatMap((g) => g.links);
  return (
    <nav aria-label="Employee portal" className="border-b border-rule bg-white print:hidden">
      <ul className="scroll-thin mx-auto flex max-w-[1200px] gap-1 overflow-x-auto px-4 md:px-6 lg:px-8">
        {links.map((l) => {
          const on = active?.link === l;
          const n = l.badge ? counts[l.badge] : 0;
          return (
            <li key={l.href}>
              <Link href={l.href} aria-current={on ? "page" : undefined} className={cn("relative flex h-11 items-center gap-1.5 whitespace-nowrap px-3 text-[13.5px] font-medium", on ? "text-ink" : "text-muted hover:text-ink")}>
                {l.label}
                {!!n && <Count n={n} />}
                {on && <motion.span layoutId="topnav-active" className="absolute inset-x-3 -bottom-px h-0.5 bg-primary" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ───────────────────────── top bar ───────────────────────── */

function Breadcrumbs({ portal, nav }: { portal: PortalId; nav: SideGroup[] }) {
  const pathname = usePathname();
  const active = useActive(nav);
  const home = portal === "admin" ? "/admin" : `/portal/${portal}`;
  const crumbs: { label: string; href?: string }[] = [{ label: portal === "admin" ? "Back office" : portalNames[portal], href: home }];
  if (active && active.link.href !== home) {
    if (active.group.title && active.group.links.length > 1) crumbs.push({ label: active.group.title });
    crumbs.push({ label: active.link.label, href: active.link.href });
    const base = active.link.href.split("?")[0];
    const rest = pathname.slice(base.length).split("/").filter(Boolean);
    if (rest.length) {
      const last = decodeURIComponent(rest[rest.length - 1]);
      crumbs.push({ label: last === "new" ? "New" : last === "edit" ? "Edit" : last.length > 24 ? `${last.slice(0, 22)}…` : last });
    }
  } else if (pathname !== home) {
    const seg = pathname.split("/").filter(Boolean).at(-1) ?? "";
    crumbs.push({ label: seg.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase()) });
  }
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1 text-[13px]">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={i} className={cn("flex min-w-0 items-center gap-1", !last && i > 0 && "hidden md:flex", i === 0 && crumbs.length > 2 && "hidden sm:flex")}>
              {i > 0 && <ChevronRight aria-hidden className="size-3.5 shrink-0 text-subtle" />}
              {c.href && !last ? (
                <Link href={c.href} className="truncate text-muted hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn("truncate", last ? "font-medium text-ink" : "text-muted")}>
                  {c.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function TopBar({
  user,
  portal,
  nav,
  onMenu,
  onCollapse,
  collapsed,
  onSearch,
  unread,
  topNav,
}: {
  user: DemoUser;
  portal: PortalId;
  nav: SideGroup[];
  onMenu: () => void;
  onCollapse: () => void;
  collapsed: boolean;
  onSearch: () => void;
  unread: number;
  topNav: boolean;
}) {
  const db = useDB();
  const router = useRouter();
  const [pending, start] = useTransition();
  const mine = (db?.notifications ?? []).filter((n) => n.userId === user.id).slice(0, 7);
  const notifHref = portal === "admin" ? "/admin/notifications" : `/portal/${portal}/notifications`;
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  const subtitle = [roleLabels[user.role], user.org ?? user.department].filter(Boolean).join(" · ");

  return (
    <header className="app-topbar sticky top-0 z-40 flex h-14 items-center gap-3 px-4 md:px-6 print:hidden">
      {topNav ? (
        <Link href="/portal/employee" className="mr-2 shrink-0">
          <Logo name="Gelan Gura Industrial Park" compact />
        </Link>
      ) : (
        <>
          <button type="button" onClick={onMenu} aria-label="Open navigation" className="grid size-8 place-items-center rounded-md text-ink-soft hover:bg-paper lg:hidden">
            <MenuIcon className="size-[18px]" />
          </button>
          <Tip label={collapsed ? "Expand sidebar" : "Collapse sidebar"} side="bottom">
            <button type="button" onClick={onCollapse} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={collapsed} className="hidden size-8 place-items-center rounded-md text-muted hover:bg-paper hover:text-ink lg:grid">
              {collapsed ? <PanelLeftOpen className="size-[18px]" strokeWidth={1.75} /> : <PanelLeftClose className="size-[18px]" strokeWidth={1.75} />}
            </button>
          </Tip>
          <span aria-hidden className="hidden h-5 w-px bg-rule lg:block" />
        </>
      )}
      {!topNav && <Breadcrumbs portal={portal} nav={nav} />}

      <div className="ml-auto flex items-center gap-1.5 md:gap-2">
        <button type="button" onClick={onSearch} className="flex h-8 items-center gap-2 rounded-lg border border-rule bg-white/70 px-2.5 text-[13px] text-muted shadow-[0_1px_2px_rgb(16_24_20/0.04)] transition-colors hover:border-rule-strong hover:text-ink md:w-[260px]">
          <Search className="size-3.5" strokeWidth={1.75} />
          <span className="hidden flex-1 text-left md:inline">Search…</span>
          <kbd className="hidden rounded border border-rule bg-white px-1.5 font-sans text-[11px] text-subtle md:inline">Ctrl K</kbd>
        </button>

        <LanguageSwitcher label="Language" className="hidden h-8 rounded-md px-2 text-[13px] text-ink-soft hover:bg-paper hover:text-ink sm:inline-flex" />

        <DropdownMenu.Root>
          <DropdownMenu.Trigger aria-label={`Notifications (${unread} unread)`} className="relative grid size-8 place-items-center rounded-md text-ink-soft outline-none hover:bg-paper hover:text-ink data-[state=open]:bg-paper">
            <Bell className="size-[18px]" strokeWidth={1.75} />
            <AnimatePresence>
              {unread > 0 && (
                <motion.span key={unread} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="num absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white ring-2 ring-white">
                  {unread}
                </motion.span>
              )}
            </AnimatePresence>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className="app-scope z-[60] w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] shadow-[var(--shadow-pop)] data-[state=open]:animate-[menuIn_140ms_ease-out]">
              <div className="flex items-center justify-between border-b border-rule px-4 py-2.5">
                <p className="text-[13.5px] font-semibold">Notifications</p>
                {unread > 0 && (
                  <button type="button" className="text-[12.5px] font-medium text-primary hover:underline" onClick={() => markNotificationsRead(user.id)}>
                    Mark all as read
                  </button>
                )}
              </div>
              <div className="scroll-thin max-h-[380px] overflow-y-auto">
                {mine.length === 0 ? (
                  <p className="px-4 py-8 text-center text-[13px] text-muted">You&apos;re all caught up.</p>
                ) : (
                  mine.map((n) => (
                    <DropdownMenu.Item key={n.id} asChild>
                      <Link href={n.href} onClick={() => markNotificationsRead(user.id, n.id)} className="flex gap-3 border-b border-rule px-4 py-2.5 outline-none last:border-b-0 data-[highlighted]:bg-[#f7f9f8]">
                        <span aria-hidden className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")} />
                        <span className="min-w-0">
                          <span className={cn("block text-[13.5px]", !n.read && "font-medium")}>{n.title}</span>
                          <span className="mt-0.5 line-clamp-2 block text-[12.5px] text-muted">{n.body}</span>
                          <span className="mt-0.5 block text-[11.5px] text-subtle">{fmtAgo(n.at)}</span>
                        </span>
                        {!n.read && <span className="sr-only">Unread</span>}
                      </Link>
                    </DropdownMenu.Item>
                  ))
                )}
              </div>
              <DropdownMenu.Item asChild>
                <Link href={notifHref} className="block border-t border-rule px-4 py-2 text-center text-[13px] font-medium text-primary outline-none data-[highlighted]:bg-paper">
                  View all notifications
                </Link>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-1.5 outline-none hover:bg-paper data-[state=open]:bg-paper">
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-[#2a8a68] to-[#0f4a36] text-[12px] font-semibold text-white ring-2 ring-white shadow-[0_2px_6px_-1px_rgb(15_74_54/0.4)]">
              {initials}
            </span>
            <span className="hidden max-w-[220px] text-left xl:block">
              <span className="block truncate text-[13px] font-medium leading-tight">{user.name}</span>
              <span className="block truncate text-[11.5px] leading-tight text-muted">{subtitle}</span>
            </span>
            <ChevronDown className="hidden size-3.5 text-muted md:block" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className="app-scope z-[60] w-[260px] rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] p-1 shadow-[var(--shadow-pop)] data-[state=open]:animate-[menuIn_140ms_ease-out]">
              <div className="flex items-center gap-3 border-b border-rule px-2.5 pb-2.5 pt-1.5">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-[12.5px] font-semibold text-white">
                  {initials}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-medium">{user.name}</span>
                  <span className="block truncate text-[12px] text-muted">{user.email}</span>
                </span>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-b border-rule px-2.5 py-2 text-[12px]">
                <dt className="text-subtle">Role</dt>
                <dd className="truncate text-ink-soft">{roleLabels[user.role]}</dd>
                {(user.department || user.org) && (
                  <>
                    <dt className="text-subtle">{user.org ? "Company" : "Department"}</dt>
                    <dd className="truncate text-ink-soft">{user.org ?? user.department}</dd>
                  </>
                )}
              </dl>
              <div className="py-1">
                {portal !== "admin" && portal !== "employee" && (
                  <DropdownMenu.Item asChild>
                    <Link href={`/portal/${portal}/profile`} className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13.5px] outline-none data-[highlighted]:bg-paper">
                      <User className="size-4 text-muted" /> Profile
                    </Link>
                  </DropdownMenu.Item>
                )}
                {portal === "admin" && (
                  <DropdownMenu.Item asChild>
                    <Link href="/portal/employee" className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13.5px] outline-none data-[highlighted]:bg-paper">
                      <User className="size-4 text-muted" /> Employee self-service
                    </Link>
                  </DropdownMenu.Item>
                )}
                {portal === "employee" && (
                  <DropdownMenu.Item asChild>
                    <Link href="/admin" className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13.5px] outline-none data-[highlighted]:bg-paper">
                      <FileText className="size-4 text-muted" /> Back office
                    </Link>
                  </DropdownMenu.Item>
                )}
                <DropdownMenu.Item asChild>
                  <Link href="/" className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13.5px] outline-none data-[highlighted]:bg-paper">
                    <Globe className="size-4 text-muted" /> Public website
                  </Link>
                </DropdownMenu.Item>
              </div>
              <DropdownMenu.Separator className="h-px bg-rule" />
              <DropdownMenu.Item
                onSelect={() =>
                  start(async () => {
                    await signOut();
                    router.push("/login");
                    router.refresh();
                  })
                }
                className={cn("mt-1 flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-[13.5px] outline-none data-[highlighted]:bg-paper", pending && "opacity-50")}
              >
                <LogOut className="size-4 text-muted" /> Sign out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}

/* ───────────────────────── command palette ───────────────────────── */

interface Hit {
  id: string;
  group: string;
  label: string;
  hint?: string;
  href: string;
}

function CommandPalette({ open, onOpenChange, portal, nav, user }: { open: boolean; onOpenChange: (o: boolean) => void; portal: PortalId; nav: SideGroup[]; user: DemoUser }) {
  const db = useDB();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const hits = useMemo<Hit[]>(() => {
    const needle = q.trim().toLowerCase();
    const m = (...s: (string | undefined)[]) => !needle || s.some((x) => x?.toLowerCase().includes(needle));
    const pages: Hit[] = nav.flatMap((g) => g.links.filter((l) => m(l.label, g.title)).map((l) => ({ id: `p-${l.href}`, group: "Pages", label: l.label, hint: g.title, href: l.href })));
    if (!db) return pages.slice(0, 8);
    const out: Hit[] = [...pages.slice(0, needle ? 6 : 8)];
    if (!needle) return out;
    if (portal === "admin") {
      const cases = db.cases.filter((c) => c.status !== "draft" && caseVisible(db, user.role, c));
      out.push(...cases.filter((c) => m(c.ref, c.title, c.ownerOrg, c.ownerName)).slice(0, 6).map((c) => ({ id: c.ref, group: "Records", label: c.title, hint: `${c.ref} · ${caseKinds[c.kind].label}`, href: caseHref(c, "staff") })));
      if (canWith(db, user.role, "tenant-services")) out.push(...tenants.filter((t) => m(t.name, t.shedCode)).slice(0, 4).map((t) => ({ id: `t-${t.slug}`, group: "Resident companies", label: t.name, hint: `Shed ${t.shedCode}`, href: `/admin/tenants?q=${encodeURIComponent(t.name)}` })));
      if (canWith(db, user.role, "users")) out.push(...demoUsers.filter((u) => m(u.name, u.email, u.department)).slice(0, 4).map((u) => ({ id: `u-${u.id}`, group: "People", label: u.name, hint: roleLabels[u.role], href: `/admin/users?q=${encodeURIComponent(u.email)}` })));
      if (canWith(db, user.role, "cms")) out.push(...db.content.filter((c) => m(c.title)).slice(0, 4).map((c) => ({ id: `c-${c.id}`, group: "Content", label: c.title, hint: c.type, href: `/admin/cms/${c.id}` })));
    } else {
      out.push(...db.cases.filter((c) => (c.ownerId === user.id || c.counterpartId === user.id) && m(c.ref, c.title)).slice(0, 6).map((c) => ({ id: c.ref, group: "My records", label: c.title, hint: c.ref, href: caseHref(c, c.counterpartId === user.id ? "counterpart" : "owner") })));
    }
    return out;
  }, [q, nav, db, portal, user]);

  useEffect(() => setIdx(0), [q]);
  useEffect(() => {
    if (!open) setQ("");
  }, [open]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${idx}"]`)?.scrollIntoView({ block: "nearest" });
  }, [idx]);

  const go = useCallback(
    (h: Hit) => {
      onOpenChange(false);
      router.push(h.href);
    },
    [onOpenChange, router],
  );

  const groups = hits.reduce<Record<string, (Hit & { i: number })[]>>((acc, h, i) => {
    (acc[h.group] ??= []).push({ ...h, i });
    return acc;
  }, {});

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[85] bg-[#101814]/30 data-[state=open]:animate-[fadeIn_120ms_ease-out]" />
        <Dialog.Content aria-describedby={undefined} className="app-scope fixed left-1/2 top-[12vh] z-[86] w-[calc(100vw-24px)] max-w-[600px] -translate-x-1/2 overflow-hidden rounded-xl border border-rule bg-white shadow-[var(--shadow-pop)] data-[state=open]:animate-[menuIn_150ms_ease-out]">
          <Dialog.Title className="sr-only">Search</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-rule px-4">
            <Search className="size-4 text-subtle" strokeWidth={1.75} />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setIdx((i) => Math.min(hits.length - 1, i + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setIdx((i) => Math.max(0, i - 1));
                } else if (e.key === "Enter" && hits[idx]) {
                  e.preventDefault();
                  go(hits[idx]);
                }
              }}
              role="combobox"
              aria-expanded
              aria-controls="cmd-list"
              aria-activedescendant={hits[idx] ? `cmd-${idx}` : undefined}
              placeholder={portal === "admin" ? "Search pages, references, resident companies, people…" : "Search pages and your records…"}
              className="h-12 flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-subtle"
            />
            <kbd className="rounded border border-rule px-1.5 text-[11px] text-subtle">Esc</kbd>
          </div>
          <ul id="cmd-list" ref={listRef} role="listbox" className="scroll-thin max-h-[min(420px,60vh)] overflow-y-auto p-1.5">
            {hits.length === 0 && <li className="px-3 py-10 text-center text-[13px] text-muted">No results for “{q}”.</li>}
            {Object.entries(groups).map(([g, items]) => (
              <li key={g} role="presentation">
                <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">{g}</p>
                <ul role="presentation">
                  {items.map((h) => (
                    <li
                      key={h.id}
                      id={`cmd-${h.i}`}
                      data-idx={h.i}
                      role="option"
                      aria-selected={h.i === idx}
                      onMouseMove={() => setIdx(h.i)}
                      onClick={() => go(h)}
                      className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2", h.i === idx && "bg-paper")}
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-md border border-rule bg-white text-muted">
                        {g === "People" ? <Users className="size-3.5" /> : g === "Pages" ? <ChevronRight className="size-3.5" /> : <FileText className="size-3.5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px]">{h.label}</span>
                        {h.hint && <span className="block truncate text-[12px] text-muted">{h.hint}</span>}
                      </span>
                      {h.i === idx && <CornerDownLeft className="size-3.5 text-subtle" />}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4 border-t border-rule bg-[#fafbfa] px-4 py-2 text-[11.5px] text-subtle">
            <span>↑↓ to move</span>
            <span>↵ to open</span>
            <span className="ml-auto">Results respect your permissions</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ───────────────────────── session expiry ───────────────────────── */

const IDLE_MS = 25 * 60 * 1000;
const WARN_S = 60;

/** Warns after 25 idle minutes and signs out after a further minute without activity. */
function IdleGuard() {
  const router = useRouter();
  const [left, setLeft] = useState<number | null>(null);
  const last = useRef(Date.now());

  useEffect(() => {
    const bump = () => {
      if (left === null) last.current = Date.now();
    };
    const evs = ["pointerdown", "keydown", "scroll", "pointermove"] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const t = window.setInterval(() => {
      const idle = Date.now() - last.current;
      if (idle >= IDLE_MS) {
        const remain = WARN_S - Math.floor((idle - IDLE_MS) / 1000);
        if (remain <= 0) {
          window.clearInterval(t);
          signOut().then(() => {
            router.push("/login?expired=1");
            router.refresh();
          });
        } else setLeft(remain);
      }
    }, 1000);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, bump));
      window.clearInterval(t);
    };
  }, [left, router]);

  const stay = () => {
    last.current = Date.now();
    setLeft(null);
  };

  return (
    <Dialog.Root open={left !== null} onOpenChange={(o) => !o && stay()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[95] bg-[#101814]/40" />
        <Dialog.Content role="alertdialog" className="app-scope fixed left-1/2 top-1/2 z-[96] w-[calc(100vw-32px)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-rule bg-white shadow-[var(--shadow-card)] p-6 shadow-[var(--shadow-pop)]">
          <Dialog.Title className="text-[15px] font-semibold">Your session is about to expire</Dialog.Title>
          <Dialog.Description className="mt-1.5 text-[13.5px] text-muted">
            For security you will be signed out in <span className="num font-semibold text-ink">{left}</span> seconds because of inactivity. Unsaved changes may be lost.
          </Dialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() =>
                signOut().then(() => {
                  router.push("/login");
                  router.refresh();
                })
              }
              className="h-9 rounded-md border border-rule-strong px-3.5 text-[13.5px] font-medium hover:bg-paper"
            >
              Sign out
            </button>
            <button type="button" autoFocus onClick={stay} className="h-9 rounded-md bg-primary px-3.5 text-[13.5px] font-medium text-white hover:bg-primary-deep">
              Stay signed in
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
