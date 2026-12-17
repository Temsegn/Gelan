"use client";

import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { Btn, Field, Input } from "@/components/portal/ui";
import { findAccount, needsMfa, sessionClaims } from "@/lib/auth/access";
import { homeFor, type DemoUser } from "@/lib/auth/roles";
import { signInAs } from "@/lib/auth/session";
import { useDB } from "@/lib/db/store";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const denied = params.get("denied");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const db = useDB();

  const go = (u: DemoUser) =>
    start(async () => {
      setError("");
      if (!u.active) {
        setError("This account is suspended. Contact the System Administrator.");
        return;
      }
      if (needsMfa(u)) {
        router.push(`/mfa?uid=${u.id}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
        return;
      }
      await signInAs(u.id, sessionClaims(u));
      router.push(next && !denied ? next : homeFor(u.role));
      router.refresh();
    });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const u = findAccount(db, email);
    if (!u || password !== "Demo@1234") {
      setError("Email or password is incorrect.");
      return;
    }
    go(u);
  };


  return (
    <div>
      <h1 className="font-serif text-[34px] font-semibold">Sign in</h1>
      <p className="mt-2 text-[15px] text-muted">
        No account yet?{" "}
        <Link href="/register" className="font-medium text-primary underline underline-offset-2">
          Register
        </Link>
      </p>
      {denied && <p role="alert" className="mt-6 border-l-2 border-danger bg-danger/5 px-4 py-3 text-[14px]">Your current account does not have access to that area. Sign in with an authorised account.</p>}

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field label="Email address" htmlFor="email" required>
          <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
        </Field>
        <Field label="Password" htmlFor="password" required>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} />
        </Field>
        {error && <p role="alert" className="text-[14px] text-danger">{error}</p>}
        <div className="flex items-center justify-between">
          <Btn type="submit" variant="ink" disabled={pending} className="h-11 px-6">
            Sign in →
          </Btn>
          <Link href="/forgot-password" className="text-[14px] text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
      </form>

    </div>
  );
}
