"use server";

import { cookies } from "next/headers";
import { demoUsers, roleLabels, SESSION_COOKIE, type DemoUser, type Role } from "./roles";

/**
 * DEMO session. The cookie carries the account id plus the role the administrator has assigned
 * (account state lives in the browser demo store, so the client resolves it at sign-in).
 * Replaced by NestJS JWT + refresh cookie, where the server resolves roles itself.
 */
interface Claims {
  id: string;
  role?: string;
  name?: string;
  email?: string;
  department?: string;
}

const validRole = (r?: string): r is Role => !!r && r in roleLabels;

function toUser(c: Claims): DemoUser | null {
  const base = demoUsers.find((u) => u.id === c.id);
  if (base) return { ...base, role: validRole(c.role) ? c.role : base.role };
  if (c.id.startsWith("u-inv-") && c.name && c.email && validRole(c.role)) {
    return { id: c.id, name: c.name, email: c.email, role: c.role, department: c.department, title: roleLabels[c.role], active: true, mfa: false, lastLogin: new Date().toISOString() };
  }
  return null;
}

export async function getSessionUser(): Promise<DemoUser | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw)) as Claims;
    if (c && typeof c.id === "string") return toUser(c);
  } catch {
    /* older cookie format: bare id */
  }
  return toUser({ id: raw });
}

export async function signInAs(userId: string, claims?: Omit<Claims, "id">) {
  const user = toUser({ id: userId, ...claims });
  if (!user) throw new Error("Unknown user");
  const value: Claims = { id: user.id, role: user.role };
  if (userId.startsWith("u-inv-")) Object.assign(value, { name: user.name, email: user.email, department: user.department });
  (await cookies()).set(SESSION_COOKIE, encodeURIComponent(JSON.stringify(value)), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return user;
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
}
