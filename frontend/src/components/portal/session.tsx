"use client";

import { createContext, useContext } from "react";
import type { DemoUser } from "@/lib/auth/roles";

const Ctx = createContext<DemoUser | null>(null);

export function SessionProvider({ user, children }: { user: DemoUser; children: React.ReactNode }) {
  return <Ctx.Provider value={user}>{children}</Ctx.Provider>;
}

export function useSession(): DemoUser {
  const u = useContext(Ctx);
  if (!u) throw new Error("useSession outside SessionProvider");
  return u;
}
