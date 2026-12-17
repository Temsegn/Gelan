"use client";

import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { Btn, Field, Input } from "@/components/portal/ui";
import { allAccounts, findAccount, needsMfa, sessionClaims } from "@/lib/auth/access";
import { landingFor, roleLabels, type DemoUser } from "@/lib/auth/roles";
import { signInAs } from "@/lib/auth/session";
import { useDB } from "@/lib/db/store";

const TEST_PASSWORD = "Demo@1234";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const denied = params.get("denied");
  const expired = params.get("expired");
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
      router.push(landingFor(u.role, next));
      router.refresh();
    });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const u = findAccount(db, email);
    if (!u || password !== TEST_PASSWORD) {
      setError("Email or password is incorrect.");
      return;
    }
    go(u);
  };
  const accounts = allAccounts(db).filter((u) => u.active);

  return (
    <div>
      <h1 className="font-serif text-[34px] font-semibold">Sign in</h1>
      <p className="mt-2 text-[15px] text-muted">
        No account yet?{" "}
        <Link href="/register" className="font-medium text-primary underline underline-offset-2">
          Register
        </Link>
      </p>
      {expired && <p role="status" className="mt-6 border-l-2 border-warning bg-warning/5 px-4 py-3 text-[14px]">Your session expired after a period of inactivity. Sign in again to continue.</p>}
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

      <section className="mt-12 border-t border-rule pt-6" aria-labelledby="test-accounts">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="test-accounts" className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink">Test accounts</h2>
          <p className="text-[13px] text-muted">
            Password for all: <code className="bg-paper px-1.5 py-0.5 text-ink">{TEST_PASSWORD}</code>
          </p>
        </div>
        <p className="mt-1 text-[13px] text-muted">Click an account to fill in the form. Accounts marked MFA accept any 6-digit code.</p>
        <table className="mt-3 w-full text-left text-[13px]">
          <tbody className="divide-y divide-rule border-y border-rule">
            {accounts.map((u) => (
              <tr key={u.id}>
                <td className="py-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(u.email);
                      setPassword(TEST_PASSWORD);
                      setError("");
                    }}
                    className="flex w-full flex-wrap items-baseline justify-between gap-x-4 py-2 text-left hover:text-primary"
                  >
                    <span className="font-medium">{roleLabels[u.role]}</span>
                    <span className="flex items-baseline gap-3 text-muted">
                      <span className="font-mono text-[12px]">{u.email}</span>
                      {needsMfa(u) && <span className="text-[11px] uppercase tracking-[0.08em] text-subtle">MFA</span>}
                    </span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
