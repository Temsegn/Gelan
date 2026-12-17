"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Btn, Field, FileDrop, Input, Select, Textarea } from "@/components/portal/ui";
import { useSession } from "@/components/portal/session";
import { caseHref, createCase, transitionCase, updateCaseFields, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import { sectors } from "@/mocks/data/sectors";
import { sheds } from "@/mocks/data/sheds";

const steps = ["Company", "Project", "Facility", "Documents", "Review"];
const requiredDocs = ["Business plan", "Certificate of incorporation", "Passport / ID of director", "Audited financial statements", "Environmental pre-assessment"];

type V = Record<string, string>;

const fieldMap: [key: string, label: string][] = [
  ["company", "Company"],
  ["regNo", "Registration number"],
  ["country", "Country of registration"],
  ["ownership", "Ownership"],
  ["sector", "Sector"],
  ["products", "Products"],
  ["capital", "Investment capital"],
  ["employment", "Expected employment"],
  ["start", "Production start"],
  ["exportShare", "Export share"],
  ["facility", "Facility requested"],
  ["power", "Power requirement"],
  ["water", "Water requirement"],
  ["environment", "Environmental notes"],
];

/** Investment application: five steps, saves drafts, document checklist. */
export function ApplicationWizard({ draftRef }: { draftRef?: string }) {
  const user = useSession();
  const db = useDB();
  const router = useRouter();
  const draft = draftRef ? db?.cases.find((c) => c.ref === draftRef) : undefined;
  const initial: V = { company: user.org ?? "", country: "", ownership: "Foreign", sector: "", capital: "", employment: "", start: "", exportShare: "", facility: "", power: "", water: "", environment: "", products: "", regNo: "" };
  if (draft) for (const [k, label] of fieldMap) initial[k] = draft.fields.find((f) => f.label === label)?.value ?? initial[k];
  const [v, setV] = useState<V>(initial);
  const [step, setStep] = useState(0);
  const [docs, setDocs] = useState<Record<string, { name: string; sizeKb: number }[]>>({});
  const [ref, setRef] = useState<string | undefined>(draftRef);
  const [errors, setErrors] = useState<V>({});

  const set = (k: string, val: string) => setV((p) => ({ ...p, [k]: val }));
  const available = sheds.filter((s) => s.status === "available");

  const fields = () => fieldMap.filter(([k]) => v[k]).map(([k, label]) => ({ label, value: v[k] }));
  const title = () => `${v.company || "New application"} — ${v.sector || "sector TBD"}`;

  const saveDraft = () => {
    if (ref) updateCaseFields(ref, fields(), title());
    else {
      const rec = createCase({ kind: "investment-application", title: title(), owner: { id: user.id, name: user.name, email: user.email, org: user.org }, category: v.sector, fields: fields(), status: "draft" });
      setRef(rec.ref);
    }
    toast.success("Draft saved");
  };

  const validate = () => {
    const e: V = {};
    if (step === 0) {
      if (!v.company) e.company = "Required";
      if (!v.country) e.country = "Required";
      if (!v.regNo) e.regNo = "Required";
    }
    if (step === 1) {
      if (!v.sector) e.sector = "Required";
      if (!v.products) e.products = "Required";
      if (!v.capital) e.capital = "Required";
      if (!v.employment) e.employment = "Required";
    }
    if (step === 2 && !v.facility) e.facility = "Select a facility";
    if (step === 3) {
      const missing = requiredDocs.slice(0, 3).filter((d) => !docs[d]?.length);
      if (missing.length) e.docs = `Upload: ${missing.join(", ")}`;
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = () => {
    const allDocs = Object.values(docs).flat().map((d) => d.name);
    let r = ref;
    if (r) updateCaseFields(r, fields(), title());
    else r = createCase({ kind: "investment-application", title: title(), owner: { id: user.id, name: user.name, email: user.email, org: user.org }, category: v.sector, fields: fields(), documents: allDocs, status: "draft" }).ref;
    transitionCase(r, "submitted", user, "Application submitted by investor");
    toast.success(`Application ${r} submitted`);
    router.push(caseHref({ ref: r, kind: "investment-application", ownerId: user.id } as never, "owner"));
  };

  const e = errors;
  return (
    <div className="max-w-[820px]">
      <ol className="mb-10 grid grid-cols-5 border-t border-rule">
        {steps.map((s, i) => (
          <li key={s}>
            <button type="button" onClick={() => i < step && setStep(i)} className={cn("-mt-px w-full border-t-2 pt-3 text-left text-[13px]", i <= step ? "border-primary text-ink" : "border-transparent text-subtle")} aria-current={i === step ? "step" : undefined}>
              <span className="font-semibold tabular">{String(i + 1).padStart(2, "0")}</span> <span className="hidden md:inline">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Company name" htmlFor="a-co" required error={e.company} className="sm:col-span-2">
            <Input id="a-co" value={v.company} onChange={(x) => set("company", x.target.value)} />
          </Field>
          <Field label="Registration number" htmlFor="a-rn" required error={e.regNo}>
            <Input id="a-rn" value={v.regNo} onChange={(x) => set("regNo", x.target.value)} />
          </Field>
          <Field label="Country of registration" htmlFor="a-ct" required error={e.country}>
            <Select id="a-ct" placeholder="Select…" options={["Ethiopia", "China", "India", "Türkiye", "United Arab Emirates", "Germany", "Other"]} value={v.country} onChange={(x) => set("country", x.target.value)} />
          </Field>
          <Field label="Ownership" htmlFor="a-ow">
            <Select id="a-ow" options={["Foreign", "Domestic", "Joint venture"]} value={v.ownership} onChange={(x) => set("ownership", x.target.value)} />
          </Field>
        </div>
      )}
      {step === 1 && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Sector" htmlFor="a-se" required error={e.sector}>
            <Select id="a-se" placeholder="Select…" options={sectors.map((s) => s.name.en)} value={v.sector} onChange={(x) => set("sector", x.target.value)} />
          </Field>
          <Field label="Investment capital" htmlFor="a-cap" required error={e.capital} hint="e.g. USD 5 million">
            <Input id="a-cap" value={v.capital} onChange={(x) => set("capital", x.target.value)} />
          </Field>
          <Field label="Products" htmlFor="a-pr" required error={e.products} className="sm:col-span-2">
            <Textarea id="a-pr" rows={3} value={v.products} onChange={(x) => set("products", x.target.value)} />
          </Field>
          <Field label="Expected employment" htmlFor="a-em" required error={e.employment}>
            <Input id="a-em" inputMode="numeric" value={v.employment} onChange={(x) => set("employment", x.target.value)} />
          </Field>
          <Field label="Planned production start" htmlFor="a-st">
            <Input id="a-st" type="month" value={v.start} onChange={(x) => set("start", x.target.value)} />
          </Field>
          <Field label="Expected export share" htmlFor="a-ex">
            <Select id="a-ex" placeholder="Select…" options={["0%", "1–25%", "26–50%", "51–80%", "Over 80%"]} value={v.exportShare} onChange={(x) => set("exportShare", x.target.value)} />
          </Field>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-6">
          <fieldset>
            <legend className="text-[13px] font-medium">
              Facility requested <span className="text-danger">*</span>
            </legend>
            {e.facility && <p role="alert" className="mt-1 text-[13px] text-danger">{e.facility}</p>}
            <div className="mt-2 divide-y divide-rule border border-rule">
              {[...available.map((s) => ({ id: `Shed ${s.code}`, desc: `${s.areaSqm.toLocaleString()} m² · ${s.powerKva} kVA · ${s.zone} zone${s.craneReady ? " · crane-ready" : ""}` })), { id: "Serviced land plot", desc: "Construct your own facility on a serviced plot" }].map((o) => (
                <label key={o.id} className={cn("flex cursor-pointer items-center gap-3 px-4 py-3", v.facility === o.id && "bg-primary-tint")}>
                  <input type="radio" name="facility" checked={v.facility === o.id} onChange={() => set("facility", o.id)} className="accent-[var(--gg-primary)]" />
                  <span>
                    <span className="block text-[14px] font-medium">{o.id}</span>
                    <span className="text-[13px] text-muted">{o.desc}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Power requirement (kVA)" htmlFor="a-pw">
              <Input id="a-pw" value={v.power} onChange={(x) => set("power", x.target.value)} />
            </Field>
            <Field label="Water requirement (m³/day)" htmlFor="a-wa">
              <Input id="a-wa" value={v.water} onChange={(x) => set("water", x.target.value)} />
            </Field>
            <Field label="Environmental notes" htmlFor="a-en" className="sm:col-span-2" hint="Effluent, emissions, hazardous materials">
              <Textarea id="a-en" rows={3} value={v.environment} onChange={(x) => set("environment", x.target.value)} />
            </Field>
          </div>
        </div>
      )}
      {step === 3 && (
        <div>
          <p className="mb-4 text-[14px] text-muted">The first three documents are required to submit. Others may be provided during evaluation.</p>
          {e.docs && <p role="alert" className="mb-4 border-l-2 border-danger bg-danger/5 px-4 py-2 text-[14px] text-danger">{e.docs}</p>}
          <ul className="divide-y divide-rule border-y border-rule">
            {requiredDocs.map((d, i) => (
              <li key={d} className="grid gap-3 py-5 md:grid-cols-[240px_1fr]">
                <p className="text-[14px] font-medium">
                  {d}
                  {i < 3 && <span className="text-danger"> *</span>}
                  {docs[d]?.length ? <span className="ml-2 text-[12px] font-normal text-success">✓ Uploaded</span> : null}
                </p>
                <FileDrop files={docs[d] ?? []} onChange={(f) => setDocs({ ...docs, [d]: f })} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {step === 4 && (
        <dl className="border-t border-ink">
          {fieldMap.map(([k, label]) => (
            <div key={k} className="grid gap-1 border-b border-rule py-3 sm:grid-cols-[220px_1fr]">
              <dt className="text-[13px] text-muted">{label}</dt>
              <dd className="text-[15px]">{v[k] || "—"}</dd>
            </div>
          ))}
          <div className="grid gap-1 border-b border-rule py-3 sm:grid-cols-[220px_1fr]">
            <dt className="text-[13px] text-muted">Documents</dt>
            <dd className="text-[15px]">{Object.values(docs).flat().map((d) => d.name).join(", ") || "—"}</dd>
          </div>
        </dl>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
        <div className="flex gap-3">
          {step > 0 && (
            <Btn variant="ghost" onClick={() => setStep(step - 1)}>
              ← Back
            </Btn>
          )}
          <Btn variant="outline" onClick={saveDraft}>
            Save draft
          </Btn>
        </div>
        {step < 4 ? (
          <Btn variant="ink" className="h-11 px-6" onClick={() => validate() && setStep(step + 1)}>
            Continue →
          </Btn>
        ) : (
          <Btn variant="primary" className="h-11 px-6" onClick={submit}>
            Submit application →
          </Btn>
        )}
      </div>
    </div>
  );
}
