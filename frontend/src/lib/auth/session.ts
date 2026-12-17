"use server";

import { cookies } from "next/headers";
import { demoUsers, SESSION_COOKIE, type DemoUser } from "./roles";

/** DEMO session: the cookie holds a demo user id. Replaced by NestJS JWT + refresh cookie. */
export async function getSessionUser(): Promise<DemoUser | null> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  return demoUsers.find((u) => u.id === id) ?? null;
}

export async function signInAs(userId: string) {
  const user = demoUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Unknown user");
  (await cookies()).set(SESSION_COOKIE, user.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return user;
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
}
