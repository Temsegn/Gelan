"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Btn, Field, Input } from "@/components/portal/ui";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  if (sent)
    return (
      <div>
        <h1 className="font-serif text-[32px] font-semibold">Check your email</h1>
        <p className="mt-3 text-[15px] text-muted">If an account exists for <strong className="text-ink">{email}</strong>, we sent a link to reset your password. The link expires in 30 minutes.</p>
        <p className="mt-6 text-[14px]">
          Demo: <Link href="/reset-password" className="text-primary underline">open the reset link</Link>
        </p>
      </div>
    );
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address");
        setSent(true);
      }}
    >
      <h1 className="font-serif text-[32px] font-semibold">Reset your password</h1>
      <p className="mt-2 text-[15px] text-muted">Enter the email address for your account and we will send you a reset link.</p>
      <Field label="Email address" htmlFor="f-email" required error={err} className="mt-8">
        <Input id="f-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err} />
      </Field>
      <div className="mt-6 flex items-center gap-6">
        <Btn type="submit" variant="ink" className="h-11 px-6">Send reset link</Btn>
        <Link href="/login" className="text-[14px] text-primary hover:underline">Back to sign in</Link>
      </div>
    </form>
  );
}

export function ResetForm() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div>
        <h1 className="font-serif text-[32px] font-semibold">Password updated</h1>
        <p className="mt-3 text-[15px] text-muted">Your password has been changed and all other sessions were signed out.</p>
        <Link href="/login" className="mt-6 inline-block text-[15px] font-medium text-primary underline">Sign in →</Link>
      </div>
    );
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (pw.length < 10 || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return setErr("Use 10+ characters with an uppercase letter and a number.");
        if (pw !== pw2) return setErr("Passwords do not match.");
        setDone(true);
      }}
    >
      <h1 className="font-serif text-[32px] font-semibold">Choose a new password</h1>
      <div className="mt-8 space-y-5">
        <Field label="New password" htmlFor="n1" required>
          <Input id="n1" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        </Field>
        <Field label="Confirm new password" htmlFor="n2" required error={err}>
          <Input id="n2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} aria-invalid={!!err} />
        </Field>
      </div>
      <Btn type="submit" variant="ink" className="mt-6 h-11 px-6">Update password</Btn>
    </form>
  );
}
