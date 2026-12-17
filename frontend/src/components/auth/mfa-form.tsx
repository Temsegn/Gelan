"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { Btn } from "@/components/portal/ui";
import { findAccount, sessionClaims } from "@/lib/auth/access";
import { homeFor } from "@/lib/auth/roles";
import { signInAs } from "@/lib/auth/session";
import { useDB } from "@/lib/db/store";

export function MfaForm() {
  const params = useSearchParams();
  const db = useDB();
  const user = db ? findAccount(db, params.get("uid") ?? "") : undefined;
  const next = params.get("next");
  const router = useRouter();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  if (!db) return null;
  if (!user || !user.active) return <p>Session expired. Please sign in again.</p>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (digits.join("").length !== 6) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    start(async () => {
      await signInAs(user.id, sessionClaims(user));
      router.push(next ?? homeFor(user.role));
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-leaf">Two-step verification</p>
      <h1 className="mt-3 font-serif text-[32px] font-semibold">Enter your security code</h1>
      <p className="mt-2 text-[15px] text-muted">
        {user.name}, open your authenticator app and enter the 6-digit code. <span className="text-subtle">(Demo: any 6 digits.)</span>
      </p>
      <fieldset className="mt-8">
        <legend className="sr-only">Security code</legend>
        <div className="flex gap-3">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              aria-label={`Digit ${i + 1}`}
              inputMode="numeric"
              maxLength={1}
              value={d}
              autoFocus={i === 0}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                const nd = [...digits];
                nd[i] = v;
                setDigits(nd);
                if (v && i < 5) refs.current[i + 1]?.focus();
              }}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
              }}
              onPaste={(e) => {
                const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
                if (t.length === 6) {
                  e.preventDefault();
                  setDigits(t.split(""));
                }
              }}
              className="h-14 w-12 rounded-xs border border-rule-strong text-center font-serif text-[24px] outline-none focus:border-ink"
            />
          ))}
        </div>
      </fieldset>
      {error && <p role="alert" className="mt-3 text-[14px] text-danger">{error}</p>}
      <Btn type="submit" variant="ink" disabled={pending} className="mt-8 h-11 px-6">
        Verify and continue →
      </Btn>
      <p className="mt-6 text-[13px] text-muted">Lost access to your device? Contact the ICT administrator to reset multi-factor authentication.</p>
    </form>
  );
}
