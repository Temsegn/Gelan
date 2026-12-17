import { setRequestLocale } from "next-intl/server";
import { portalNav } from "@/components/portal/nav-config";
import { PortalShell } from "@/components/portal/shell";
import { requireUser } from "@/lib/auth/guard";

export const metadata = { title: "Employee Portal", robots: { index: false } };

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, "staff", "/portal/employee");
  return (
    <PortalShell portal="employee" nav={portalNav.employee} user={user}>
      {children}
    </PortalShell>
  );
}
