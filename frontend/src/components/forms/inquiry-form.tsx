"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Btn, Field, FileDrop, Input, Select, Textarea } from "@/components/portal/ui";
import { createCase } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import { sectors } from "@/mocks/data/sectors";

const countries = ["Ethiopia", "China", "India", "Türkiye", "United Arab Emirates", "Egypt", "Kenya", "Germany", "United States", "United Kingdom", "Other"];
const amounts = ["Under USD 1 million", "USD 1–5 million", "USD 5–10 million", "USD 10–25 million", "Over USD 25 million"];
const spaces = ["Small shed (approx. 1,100 m²)", "Standard shed (approx. 2,750 m²)", "Large shed (approx. 5,500 m²)", "Serviced land plot", "Not yet determined"];

type V = {
  company: string;
  country: string;
  contact: string;
  email: string;
  phone: string;
  sector: string;
  amount: string;
  space: string;
  description: string;
  consent: boolean;
};

const steps = ["Investor", "Project", "Documents", "Review"];

/** Investment inquiry — every field from the brief, in four short steps. */
export function InquiryForm({ owner, onDoneHref }: { owner?: { id: string; name: string; email: string; org?: string }; onDoneHref?: (ref: string) => string }) {
  const [step, setStep] = useState(0);
  const [v, setV] = useState<V>({
    company: owner?.org ?? "",
    country: "",
    contact: owner?.name ?? "",
    email: owner?.email ?? "",
    phone: "",
    sector: "",
    amount: "",
    space: "",
    description: "",
    consent: false,
  });
  const [files, setFiles] = useState<{ name: string; sizeKb: number }[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof V, string>>>({});
  const [done, setDone] = useState<string | null>(null);

  const set = <K extends keyof V>(k: K, val: V[K]) => setV((p) => ({ ...p, [k]: val }));

  const validate = (s: number) => {
    const e: Partial<Record<keyof V, string>> = {};
    if (s === 0) {
      if (v.company.trim().length < 2) e.company = "Enter the investor or company name";
      if (!v.country) e.country = "Select a country";
      if (v.contact.trim().length < 2) e.contact = "Enter a contact person";
      if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Enter a valid email address";
      if (v.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a telephone number";
    }
    if (s === 1) {
      if (!v.sector) e.sector = "Select a sector";
      if (!v.amount) e.amount = "Select an estimated amount";
      if (!v.space) e.space = "Select a space requirement";
      if (v.description.trim().length < 30) e.description = "Describe the project in at least 30 characters";
    }
    if (s === 2 && !v.consent) e.consent = "Consent is required to submit";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validate(step) && setStep(step + 1);

  const submit = () => {
    const rec = createCase({
      kind: "investment-inquiry",
      title: `${v.sector} — ${v.space.split(" (")[0].toLowerCase()} inquiry`,
      owner: owner ?? { id: `public:${v.email.toLowerCase()}`, name: v.contact, email: v.email, org: v.company },
      category: v.sector,
      fields: [
        ["Company", v.company],
        ["Country", v.country],
        ["Contact person", v.contact],
        ["Telephone", v.phone],
        ["Proposed sector", v.sector],
        ["Estimated investment", v.amount],
        ["Space requirement", v.space],
        ["Project description", v.description],
      ].map(([label, value]) => ({ label, value })),
      documents: files.map((f) => f.name),
    });
    setDone(rec.ref);
  };

  if (done)
    return (
      <div className="border border-rule bg-white p-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-success">Inquiry received</p>
        <h2 className="mt-3 text-[30px]">Thank you. Your reference number is</h2>
        <p className="mt-4 inline-block border border-ink px-4 py-2 font-serif text-[28px] font-semibold tabular">{done}</p>
        <p className="mt-5 max-w-[60ch] text-[15px] text-muted">
          The Investment Promotion and Facilitation office will review your inquiry and respond within three working days. A confirmation has been sent to {v.email}.
        </p>
        <div className="mt-8 flex flex-wrap gap-6">
          <Link href={onDoneHref ? onDoneHref(done) : `/track?ref=${done}&email=${encodeURIComponent(v.email)}`} className="font-medium text-primary underline underline-offset-4">
            Track this inquiry →
          </Link>
          {!owner && (
            <Link href="/register?type=investor" className="font-medium text-ink underline underline-offset-4">
              Create an investor account
            </Link>
          )}
        </div>
      </div>
    );

  const err = (k: keyof V) => errors[k];

  return (
    <div className="max-w-[760px]">
      {/* Step line — numbered, not a progress bar */}
      <ol className="mb-10 grid grid-cols-4 border-t border-rule">
        {steps.map((s, i) => (
          <li key={s} className={cn("-mt-px border-t-2 pt-3 text-[13px]", i <= step ? "border-primary text-ink" : "border-transparent text-subtle")} aria-current={i === step ? "step" : undefined}>
            <span className="tabular font-semibold">{String(i + 1).padStart(2, "0")}</span> <span className="hidden sm:inline">{s}</span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="sr-only">Investor information</legend>
          <Field label="Investor or company name" htmlFor="q-co" required error={err("company")} className="sm:col-span-2">
            <Input id="q-co" value={v.company} onChange={(e) => set("company", e.target.value)} aria-invalid={!!err("company")} />
          </Field>
          <Field label="Country" htmlFor="q-ct" required error={err("country")}>
            <Select id="q-ct" placeholder="Select…" options={countries} value={v.country} onChange={(e) => set("country", e.target.value)} aria-invalid={!!err("country")} />
          </Field>
          <Field label="Contact person" htmlFor="q-cp" required error={err("contact")}>
            <Input id="q-cp" autoComplete="name" value={v.contact} onChange={(e) => set("contact", e.target.value)} aria-invalid={!!err("contact")} />
          </Field>
          <Field label="Email address" htmlFor="q-em" required error={err("email")}>
            <Input id="q-em" type="email" autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!err("email")} />
          </Field>
          <Field label="Telephone number" htmlFor="q-ph" required error={err("phone")} hint="Include country code">
            <Input id="q-ph" type="tel" autoComplete="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!err("phone")} />
          </Field>
        </fieldset>
      )}

      {step === 1 && (
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="sr-only">Project</legend>
          <Field label="Proposed investment sector" htmlFor="q-se" required error={err("sector")}>
            <Select id="q-se" placeholder="Select…" options={sectors.map((s) => s.name.en)} value={v.sector} onChange={(e) => set("sector", e.target.value)} aria-invalid={!!err("sector")} />
          </Field>
          <Field label="Estimated investment amount" htmlFor="q-am" required error={err("amount")}>
            <Select id="q-am" placeholder="Select…" options={amounts} value={v.amount} onChange={(e) => set("amount", e.target.value)} aria-invalid={!!err("amount")} />
          </Field>
          <Field label="Space or facility requirement" htmlFor="q-sp" required error={err("space")} className="sm:col-span-2">
            <Select id="q-sp" placeholder="Select…" options={spaces} value={v.space} onChange={(e) => set("space", e.target.value)} aria-invalid={!!err("space")} />
          </Field>
          <Field label="Project description" htmlFor="q-de" required error={err("description")} hint="Products, production process, markets, expected employment" className="sm:col-span-2">
            <Textarea id="q-de" rows={6} value={v.description} onChange={(e) => set("description", e.target.value)} aria-invalid={!!err("description")} />
          </Field>
        </fieldset>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <Field label="Supporting documents (optional)" hint="Company profile, business plan or concept note">
            <FileDrop files={files} onChange={setFiles} />
          </Field>
          <div>
            <label className="flex items-start gap-3 text-[14px]">
              <input type="checkbox" checked={v.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 accent-[var(--gg-primary)]" />
              <span>
                I confirm the information is accurate and consent to Gelan Gura Industrial Park processing it to respond to this inquiry, in line with the{" "}
                <Link href="/privacy" className="text-primary underline">
                  privacy notice
                </Link>
                .
              </span>
            </label>
            {err("consent") && <p role="alert" className="mt-1 text-[13px] text-danger">{err("consent")}</p>}
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <dl className="border-t border-ink">
            {[
              ["Investor / company", v.company],
              ["Country", v.country],
              ["Contact person", v.contact],
              ["Email", v.email],
              ["Telephone", v.phone],
              ["Sector", v.sector],
              ["Estimated investment", v.amount],
              ["Space requirement", v.space],
              ["Description", v.description],
              ["Documents", files.map((f) => f.name).join(", ") || "None"],
            ].map(([k, val]) => (
              <div key={k} className="grid gap-1 border-b border-rule py-3 sm:grid-cols-[200px_1fr]">
                <dt className="text-[13px] text-muted">{k}</dt>
                <dd className="text-[15px]">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="mt-10 flex items-center justify-between border-t border-rule pt-6">
        {step > 0 ? (
          <Btn variant="ghost" onClick={() => setStep(step - 1)}>
            ← Back
          </Btn>
        ) : (
          <span />
        )}
        {step < 3 ? (
          <Btn variant="ink" className="h-11 px-6" onClick={next}>
            Continue →
          </Btn>
        ) : (
          <Btn variant="primary" className="h-11 px-6" onClick={submit}>
            Submit inquiry →
          </Btn>
        )}
      </div>
    </div>
  );
}
