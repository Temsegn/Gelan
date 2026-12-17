import { setRequestLocale } from "next-intl/server";
import { portalNav } from "@/components/portal/nav-config";
import { PortalShell } from "@/components/portal/shell";
import { requireUser } from "@/lib/auth/guard";

export const metadata = { title: "Tenant Portal", robots: { index: false } };

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, ["tenant", "supplier"], "/portal/tenant");
  return (
    <PortalShell portal="tenant" nav={portalNav.tenant} user={user}>
      {children}
    </PortalShell>
  );
}
