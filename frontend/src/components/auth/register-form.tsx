"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Link, useRouter } from "@/i18n/navigation";
import { Btn, Field, Input, Select } from "@/components/portal/ui";
import { homeFor, userForRole } from "@/lib/auth/roles";
import { signInAs } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const types = [
  { id: "investor", label: "Investor", desc: "Explore opportunities and apply for space" },
  { id: "tenant", label: "Tenant", desc: "A company operating in the park" },
  { id: "supplier", label: "Manufacturer / Supplier", desc: "List products in the B2B marketplace" },
  { id: "buyer", label: "Buyer", desc: "Find products and contact manufacturers" },
] as const;

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    org: z.string().trim().min(2, "Enter your company or organisation"),
    country: z.string().min(1, "Select a country"),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().min(7, "Enter a telephone number"),
    password: z
      .string()
      .min(10, "At least 10 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/[0-9]/, "Include a number"),
    confirm: z.string(),
    consent: z.literal(true, { message: "You must accept the privacy notice" }),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

type Values = z.infer<typeof schema>;

export function RegisterForm() {
  const params = useSearchParams();
  const [type, setType] = useState<(typeof types)[number]["id"]>((params.get("type") as never) ?? "investor");
  const [done, setDone] = useState<string | null>(null);
  const router = useRouter();
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });

  if (done) {
    const role = type === "buyer" ? "supplier" : type;
    return (
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-success">Account created</p>
        <h1 className="mt-3 font-serif text-[32px] font-semibold">Verify your email address</h1>
        <p className="mt-3 text-[15px] text-muted">
          We sent a verification link to <strong className="text-ink">{done}</strong>. {type === "tenant" ? "Tenant accounts are activated after the Tenant Services office confirms your lease." : "Follow the link to activate your account."}
        </p>
        <div className="mt-8 border border-rule bg-paper p-5 text-[14px]">
          <p className="font-medium">Demo</p>
          <p className="mt-1 text-muted">Continue into the portal using the seeded {type} demo account.</p>
          <Btn
            className="mt-4"
            variant="ink"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const u = userForRole(role as never);
                await signInAs(u.id, { role: u.role });
                router.push(homeFor(u.role));
                router.refresh();
              })
            }
          >
            Continue to portal →
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif text-[34px] font-semibold">Create an account</h1>
      <p className="mt-2 text-[15px] text-muted">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-primary underline underline-offset-2">
          Sign in
        </Link>
      </p>

      <fieldset className="mt-8">
        <legend className="text-[13px] font-medium">I am registering as</legend>
        <div className="mt-2 grid grid-cols-2 gap-px border border-rule bg-rule">
          {types.map((t) => (
            <label key={t.id} className={cn("cursor-pointer bg-white p-4 transition-colors", type === t.id && "bg-primary-tint outline-2 -outline-offset-2 outline-primary")}>
              <input type="radio" name="type" value={t.id} checked={type === t.id} onChange={() => setType(t.id)} className="sr-only" />
              <span className="block text-[14px] font-semibold">{t.label}</span>
              <span className="mt-0.5 block text-[12px] text-muted">{t.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <form onSubmit={handleSubmit((v) => setDone(v.email))} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="r-name" required error={errors.name?.message}>
          <Input id="r-name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label={type === "buyer" ? "Company" : "Company / organisation"} htmlFor="r-org" required error={errors.org?.message}>
          <Input id="r-org" autoComplete="organization" aria-invalid={!!errors.org} {...register("org")} />
        </Field>
        <Field label="Country" htmlFor="r-country" required error={errors.country?.message}>
          <Select id="r-country" placeholder="Select…" options={["Ethiopia", "China", "India", "Türkiye", "United Arab Emirates", "Germany", "Kenya", "Other"]} aria-invalid={!!errors.country} {...register("country")} />
        </Field>
        <Field label="Telephone" htmlFor="r-phone" required error={errors.phone?.message}>
          <Input id="r-phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
        </Field>
        <Field label="Email address" htmlFor="r-email" required error={errors.email?.message} className="sm:col-span-2">
          <Input id="r-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Password" htmlFor="r-pw" required hint="10+ characters with an uppercase letter and a number" error={errors.password?.message}>
          <Input id="r-pw" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
        </Field>
        <Field label="Confirm password" htmlFor="r-pw2" required error={errors.confirm?.message}>
          <Input id="r-pw2" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
        </Field>
        <div className="sm:col-span-2">
          <label className="flex items-start gap-3 text-[14px]">
            <input type="checkbox" className="mt-1 accent-[var(--gg-primary)]" {...register("consent")} />
            <span>
              I agree to the <Link href="/privacy" className="text-primary underline">privacy notice</Link> and consent to the park processing my information to provide digital services.
            </span>
          </label>
          {errors.consent && <p role="alert" className="mt-1 text-[13px] text-danger">{errors.consent.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <Btn type="submit" variant="ink" className="h-11 px-6">
            Create account →
          </Btn>
        </div>
      </form>
    </div>
  );
}
