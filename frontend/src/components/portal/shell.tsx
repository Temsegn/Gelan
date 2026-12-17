"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Bell, ChevronDown, LogOut, Menu, RotateCcw, User, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Toaster } from "sonner";
import { useMemo, useState, useTransition } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { Logo } from "@/components/site/logo";
import { allAccounts, modulesFor, moduleForPath, sessionClaims } from "@/lib/auth/access";
import { homeFor, roleLabels, type DemoUser } from "@/lib/auth/roles";
import { signInAs, signOut } from "@/lib/auth/session";
import { helpdeskKinds, isClosed, tenantServiceKinds } from "@/lib/cases";
import { markNotificationsRead, resetDemo, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import type { DemoDB } from "@/mocks/data/portal";
import { adminNavFor, portalNames, type PortalId, type SideGroup } from "./nav-config";
import { SessionProvider } from "./session";
import { fmtAgo } from "./ui";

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
  };
}

export function PortalShell({ portal, nav, user, children }: { portal: PortalId; nav: SideGroup[]; user: DemoUser; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const db = useDB();
  const counts = useMemo(() => badgeCounts(db, user), [db, user]);
  const pathname = usePathname();
  // Back office: the sidebar and page access follow the permission matrix the System Administrator manages.
  const modules = useMemo(() => modulesFor(db, user.role), [db, user.role]);
  const navItems = portal === "admin" && db ? adminNavFor(user.role, modules) : nav;
  const account = db?.users.find((u) => u.id === user.id);
  const suspended = account ? !account.active : false;
  const needed = portal === "admin" ? moduleForPath(pathname) : null;
  const blocked = !!db && !!needed && !modules.includes(needed);

  const sidebar = <Sidebar portal={portal} nav={navItems} counts={counts} onNavigate={() => setMobileOpen(false)} />;

  return (
    <SessionProvider user={user}>
      <div className="min-h-screen bg-[#fafaf8]">
        <DemoBar user={user} />
        <div className="flex">
          <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 overflow-y-auto border-r border-rule bg-white lg:block">{sidebar}</aside>
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/40 lg:hidden" />
              <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-[71] w-[280px] overflow-y-auto bg-white lg:hidden">
                <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                <Dialog.Close aria-label="Close" className="absolute right-3 top-4 text-muted">
                  <X className="size-5" />
                </Dialog.Close>
                {sidebar}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar user={user} portal={portal} onMenu={() => setMobileOpen(true)} unread={counts.unread ?? 0} />
            <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-8 md:px-8 lg:px-10">
              {suspended ? (
                <AccessPanel title="Account suspended" body="This account has been suspended by the System Administrator. Sign out and contact the ICT office to restore access." />
              ) : blocked ? (
                <AccessPanel title="No access to this module" body={`Your role (${roleLabels[user.role]}) does not include this module. Ask the System Administrator to grant it in Roles & permissions.`} />
              ) : (
                children
              )}
            </main>
          </div>
        </div>
      </div>
      <Toaster position="bottom-right" toastOptions={{ style: { borderRadius: 2 } }} />
    </SessionProvider>
  );
}

function AccessPanel({ title, body }: { title: string; body: string }) {
  return (
    <section role="alert" className="max-w-[640px] border border-rule border-l-2 border-l-danger bg-white px-6 py-6">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-danger">Restricted</p>
      <h1 className="mt-2 font-serif text-[26px] font-semibold">{title}</h1>
      <p className="mt-2 text-[15px] text-muted">{body}</p>
      <Link href="/admin" className="mt-5 inline-block text-[14px] font-medium text-primary underline underline-offset-2">Back to dashboard →</Link>
    </section>
  );
}

function Sidebar({ portal, nav, counts, onNavigate }: { portal: PortalId; nav: SideGroup[]; counts: Record<string, number>; onNavigate: () => void }) {
  const pathname = usePathname();
  const search = useSearchParams();
  // The most specific matching link wins (longest path, query must match when present).
  const links = nav.flatMap((g) => g.links);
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
  const best = links.reduce<{ href: string; s: number }>((acc, l) => {
    const sc = score(l.href, l.exact);
    return sc > acc.s ? { href: l.href, s: sc } : acc;
  }, { href: "", s: -1 }).href;
  const isActive = (href: string) => href === best;

  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b border-rule px-5 py-5">
        <Link href="/" onClick={onNavigate}>
          <Logo name="Gelan Gura Industrial Park" compact />
        </Link>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-leaf">{portalNames[portal]}</p>
      </div>
      <nav aria-label={portalNames[portal]} className="flex-1 px-3 py-4">
        {nav.map((g, gi) => (
          <div key={gi} className={cn(gi > 0 && "mt-5")}>
            {g.title && <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">{g.title}</p>}
            <ul>
              {g.links.map((l) => {
                const active = isActive(l.href);
                const n = l.badge ? counts[l.badge] : 0;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between gap-2 border-l-2 px-3 py-2 text-[14px] transition-colors",
                        active ? "border-primary bg-primary-tint font-medium text-primary" : "border-transparent text-ink-soft hover:bg-paper hover:text-ink",
                      )}
                    >
                      <span>{l.label}</span>
                      {n > 0 && <span className="min-w-5 bg-ink px-1.5 text-center text-[11px] font-semibold leading-5 text-white tabular">{n}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-rule px-5 py-4 text-[13px]">
        <Link href="/" className="text-muted hover:text-ink">
          ← Public website
        </Link>
      </div>
    </div>
  );
}

function TopBar({ user, portal, onMenu, unread }: { user: DemoUser; portal: PortalId; onMenu: () => void; unread: number }) {
  const db = useDB();
  const router = useRouter();
  const [pending, start] = useTransition();
  const mine = (db?.notifications ?? []).filter((n) => n.userId === user.id).slice(0, 8);
  const notifHref = portal === "admin" ? "/admin/notifications" : `/portal/${portal}/notifications`;

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-rule bg-white px-5 md:px-8">
      <button type="button" onClick={onMenu} aria-label="Open navigation" className="lg:hidden">
        <Menu className="size-5" />
      </button>
      <p className="hidden text-[14px] text-muted md:block">
        {portalNames[portal]}
      </p>
      <div className="ml-auto flex items-center gap-5">
        <LanguageSwitcher label="Language" className="text-[13px] text-ink-soft hover:text-ink" />

        <DropdownMenu.Root>
          <DropdownMenu.Trigger aria-label={`Notifications (${unread} unread)`} className="relative grid size-9 place-items-center text-ink hover:text-primary">
            <Bell className="size-[18px]" strokeWidth={1.5} />
            {unread > 0 && <span className="absolute right-1 top-1 grid size-4 place-items-center bg-danger text-[10px] font-semibold text-white tabular">{unread}</span>}
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className="z-[60] w-[360px] border border-rule bg-white shadow-float">
              <div className="flex items-center justify-between border-b border-rule px-4 py-3">
                <p className="text-[14px] font-semibold">Notifications</p>
                <button type="button" className="text-[12px] text-primary hover:underline" onClick={() => markNotificationsRead(user.id)}>
                  Mark all read
                </button>
              </div>
              {mine.length === 0 ? (
                <p className="px-4 py-6 text-[14px] text-muted">No notifications.</p>
              ) : (
                mine.map((n) => (
                  <DropdownMenu.Item key={n.id} asChild>
                    <Link href={n.href} onClick={() => markNotificationsRead(user.id, n.id)} className="block border-b border-rule px-4 py-3 outline-none last:border-b-0 data-[highlighted]:bg-paper">
                      <p className="flex items-center gap-2 text-[14px] font-medium">
                        {!n.read && <span aria-label="unread" className="size-1.5 shrink-0 bg-primary" />}
                        {n.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{n.body}</p>
                      <p className="mt-1 text-[11px] text-subtle">{fmtAgo(n.at)}</p>
                    </Link>
                  </DropdownMenu.Item>
                ))
              )}
              <DropdownMenu.Item asChild>
                <Link href={notifHref} className="block px-4 py-2.5 text-center text-[13px] font-medium text-primary outline-none data-[highlighted]:bg-paper">
                  View all
                </Link>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="flex items-center gap-2.5 outline-none">
            <span aria-hidden className="grid size-8 place-items-center bg-primary text-[12px] font-semibold text-white">
              {user.name
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("")}
            </span>
            <span className="hidden text-left md:block">
              <span className="block text-[13px] font-medium leading-tight">{user.name}</span>
              <span className="block text-[11px] leading-tight text-muted">{user.org ?? roleLabels[user.role]}</span>
            </span>
            <ChevronDown className="size-3.5 text-muted" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className="z-[60] min-w-[220px] border border-rule bg-white py-1.5 shadow-float">
              <div className="border-b border-rule px-4 pb-2.5 pt-1.5">
                <p className="text-[13px] font-medium">{user.email}</p>
                <p className="text-[12px] text-muted">{roleLabels[user.role]}</p>
              </div>
              {portal !== "admin" && portal !== "employee" && (
                <DropdownMenu.Item asChild>
                  <Link href={`/portal/${portal}/profile`} className="flex items-center gap-2 px-4 py-2 text-[14px] outline-none data-[highlighted]:bg-paper">
                    <User className="size-4" /> Profile
                  </Link>
                </DropdownMenu.Item>
              )}
              <DropdownMenu.Item
                onSelect={() =>
                  start(async () => {
                    await signOut();
                    router.push("/login");
                    router.refresh();
                  })
                }
                className={cn("flex cursor-pointer items-center gap-2 px-4 py-2 text-[14px] outline-none data-[highlighted]:bg-paper", pending && "opacity-50")}
              >
                <LogOut className="size-4" /> Sign out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}

/** Demo-only strip: switch role instantly and reset seeded data. Removed in production. */
function DemoBar({ user }: { user: DemoUser }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const db = useDB();
  const accounts = allAccounts(db).filter((u) => u.active);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-ink px-5 py-1.5 text-[12px] text-white/75 md:px-8">
      <span className="font-semibold uppercase tracking-[0.12em] text-accent">Demo</span>
      <label className="flex items-center gap-2">
        <span>Viewing as</span>
        <select
          value={user.id}
          disabled={pending}
          onChange={(e) => {
            const u = accounts.find((x) => x.id === e.target.value);
            if (!u) return;
            start(async () => {
              await signInAs(u.id, sessionClaims(u));
              router.push(homeFor(u.role));
              router.refresh();
            });
          }}
          className="h-6 bg-ink-soft px-1.5 text-[12px] text-white outline-none"
        >
          {(accounts.some((u) => u.id === user.id) ? accounts : [user, ...accounts]).map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} — {roleLabels[u.role]}
            </option>
          ))}
        </select>
      </label>
      {user.previewBy && (
        <span className="flex items-center gap-3 text-white">
          <span>Administrator preview by {user.previewBy}</span>
          <Link href="/admin" className="underline underline-offset-2 hover:text-accent">Back to back office →</Link>
        </span>
      )}
      <button
        type="button"
        onClick={() => {
          if (confirm("Reset all demo data to the original seed?")) resetDemo();
        }}
        className="ml-auto inline-flex items-center gap-1.5 hover:text-white"
      >
        <RotateCcw className="size-3" /> Reset demo data
      </button>
    </div>
  );
}
