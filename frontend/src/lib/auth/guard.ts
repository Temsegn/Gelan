import "server-only";
import { redirect } from "next/navigation";
import { getSessionUser } from "./session";
import { isStaff, userForRole, type DemoUser, type Role } from "./roles";

/** Server-side route guard for portal layouts. */
export async function requireUser(locale: string, allowed: Role[] | "staff", next: string): Promise<DemoUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(next)}`);
  // The System Administrator can open every portal: external portals open as that portal's account.
  if (user.role === "system-admin" && allowed !== "staff" && !allowed.includes(user.role)) {
    return { ...userForRole(allowed[0]), previewBy: user.name };
  }
  const ok = allowed === "staff" ? isStaff(user.role) : allowed.includes(user.role);
  if (!ok) redirect(`/${locale}/login?denied=1&next=${encodeURIComponent(next)}`);
  return user;
}
