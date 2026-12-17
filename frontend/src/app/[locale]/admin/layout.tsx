import { setRequestLocale } from "next-intl/server";
import { adminNavFor } from "@/components/portal/nav-config";
import { PortalShell } from "@/components/portal/shell";
import { requireUser } from "@/lib/auth/guard";

export const metadata = { title: "Management & Back Office", robots: { index: false } };

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, "staff", "/admin");
  return (
    <PortalShell portal="admin" nav={adminNavFor(user.role)} user={user}>
      {children}
    </PortalShell>
  );
}
