import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/site/logo";

export default async function AuthLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden flex-col justify-between bg-primary p-12 text-white lg:flex">
        <Link href="/">
          <Logo name="Gelan Gura Industrial Park" light />
        </Link>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/60">Digital services</p>
          <p className="mt-5 max-w-[22ch] font-serif text-[38px] font-semibold leading-tight">One account for investors, resident companies, suppliers and staff.</p>
          <ul className="mt-10 space-y-3 border-t border-white/20 pt-8 text-[15px] text-white/80">
            <li>Investor Portal — inquiries, applications, tracking</li>
            <li>Company Portal — utilities, maintenance, billing</li>
            <li>B2B Marketplace — products and business inquiries</li>
            <li>Employee Portal and Back Office — staff only</li>
          </ul>
        </div>
        <p className="text-[12px] text-white/50">Protected by role-based access control. Multi-factor authentication is required for privileged staff accounts.</p>
      </aside>
      <main id="main" className="flex flex-col">
        <div className="flex items-center justify-between border-b border-rule px-6 py-4 lg:hidden">
          <Link href="/">
            <Logo name="Gelan Gura Industrial Park" compact />
          </Link>
        </div>
        <div className="flex flex-1 items-start justify-center px-6 py-12 lg:items-center lg:py-16">
          <div className="w-full max-w-[560px]">{children}</div>
        </div>
        <p className="px-6 pb-6 text-center text-[12px] text-subtle">
          <Link href="/" className="hover:text-ink">← Back to the public website</Link>
        </p>
      </main>
    </div>
  );
}
