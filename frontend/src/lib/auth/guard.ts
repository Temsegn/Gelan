import "server-only";
import { redirect } from "next/navigation";
import { getSessionUser } from "./session";
import { isStaff, type DemoUser, type Role } from "./roles";

/** Server-side route guard for portal layouts. */
export async function requireUser(locale: string, allowed: Role[] | "staff", next: string): Promise<DemoUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(next)}`);
  const ok = allowed === "staff" ? isStaff(user.role) : allowed.includes(user.role);
  if (!ok) redirect(`/${locale}/login?denied=1&next=${encodeURIComponent(next)}`);
  return user;
}
