"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Btn, Field, FileDrop, Input, Select, Textarea } from "@/components/portal/ui";
import { useSession } from "@/components/portal/session";
import type { CaseKind, Priority } from "@/lib/cases";
import { caseHref, createCase } from "@/lib/db/store";

const kinds: { value: CaseKind; label: string; categories: string[]; desc: string }[] = [
  { value: "utility-request", label: "Utility service request", categories: ["Power", "Water", "Telecom", "Wastewater"], desc: "New connections, capacity increases and meter issues" },
  { value: "maintenance-request", label: "Maintenance request", categories: ["Building", "Electrical", "Plumbing", "Roads & drainage", "Safety"], desc: "Repairs to sheds, common areas and infrastructure" },
  { value: "service-request", label: "Facilitation / service request", categories: ["Business registration", "Licensing & permits", "Customs", "Work permits", "Access cards", "Construction & installation"], desc: "Business Services Centre support" },
  { value: "complaint", label: "Complaint", categories: ["Service quality", "Utilities", "Billing", "Security", "Other"], desc: "Formal complaint to the park administration" },
];

export function ServiceRequestForm({ allowed, defaultKind, facility }: { allowed?: CaseKind[]; defaultKind?: CaseKind; facility?: string }) {
  const user = useSession();
  const router = useRouter();
  const options = kinds.filter((k) => !allowed || allowed.includes(k.value));
  const [kind, setKind] = useState<CaseKind>(defaultKind ?? options[0].value);
  const cfg = options.find((k) => k.value === kind) ?? options[0];
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(facility ?? "");
  const [files, setFiles] = useState<{ name: string; sizeKb: number }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!category) er.category = "Select a category";
    if (subject.trim().length < 5) er.subject = "Enter a short subject";
    if (description.trim().length < 15) er.description = "Describe the request in more detail";
    setErrors(er);
    if (Object.keys(er).length) return;
    const rec = createCase({
      kind,
      title: subject.trim(),
      owner: { id: user.id, name: user.name, email: user.email, org: user.org },
      category,
      priority,
      fields: [
        { label: "Company", value: user.org ?? user.name },
        ...(location ? [{ label: "Location / shed", value: location }] : []),
        { label: "Description", value: description.trim() },
      ],
      documents: files.map((f) => f.name),
    });
    router.push(caseHref(rec, "owner"));
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-[760px] space-y-6">
      <fieldset>
        <legend className="text-[13px] font-medium">Request type</legend>
        <div className="mt-2 grid gap-px border border-rule bg-rule sm:grid-cols-2">
          {options.map((k) => (
            <label key={k.value} className={`cursor-pointer bg-white p-4 ${kind === k.value ? "bg-primary-tint outline-2 -outline-offset-2 outline-primary" : ""}`}>
              <input
                type="radio"
                name="kind"
                className="sr-only"
                checked={kind === k.value}
                onChange={() => {
                  setKind(k.value);
                  setCategory("");
                }}
              />
              <span className="block text-[14px] font-semibold">{k.label}</span>
              <span className="mt-0.5 block text-[12px] text-muted">{k.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Category" htmlFor="sr-c" required error={errors.category}>
          <Select id="sr-c" placeholder="Select…" options={cfg.categories} value={category} onChange={(e) => setCategory(e.target.value)} aria-invalid={!!errors.category} />
        </Field>
        <Field label="Priority" htmlFor="sr-p">
          <Select
            id="sr-p"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            options={[
              { value: "low", label: "Low — no impact on operations" },
              { value: "normal", label: "Normal" },
              { value: "high", label: "High — affects production" },
              { value: "urgent", label: "Urgent — safety risk or stoppage" },
            ]}
          />
        </Field>
        <Field label="Subject" htmlFor="sr-s" required error={errors.subject} className="sm:col-span-2">
          <Input id="sr-s" value={subject} onChange={(e) => setSubject(e.target.value)} aria-invalid={!!errors.subject} />
        </Field>
        {kind !== "complaint" && (
          <Field label="Location / shed" htmlFor="sr-l" className="sm:col-span-2">
            <Input id="sr-l" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Shed A-01, production bay 2" />
          </Field>
        )}
        <Field label="Description" htmlFor="sr-d" required error={errors.description} className="sm:col-span-2">
          <Textarea id="sr-d" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} aria-invalid={!!errors.description} />
        </Field>
      </div>
      <Field label="Photos or documents (optional)">
        <FileDrop files={files} onChange={setFiles} />
      </Field>
      <div className="border-t border-rule pt-6">
        <Btn type="submit" variant="ink" className="h-11 px-6">
          Submit request →
        </Btn>
      </div>
    </form>
  );
}
