import { setRequestLocale } from "next-intl/server";
import { portalNav } from "@/components/portal/nav-config";
import { PortalShell } from "@/components/portal/shell";
import { requireUser } from "@/lib/auth/guard";

export const metadata = { title: "B2B Marketplace Portal", robots: { index: false } };

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, ["supplier", "tenant"], "/portal/supplier");
  return (
    <PortalShell portal="supplier" nav={portalNav.supplier} user={user}>
      {children}
    </PortalShell>
  );
}
