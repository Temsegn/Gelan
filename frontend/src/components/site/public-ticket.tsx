"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { createCase } from "@/lib/db/store";
import type { CaseKind, Priority } from "@/lib/cases";
import { FileDrop } from "@/components/portal/ui";
import { cn } from "@/lib/utils";

const categories = ["General inquiry", "Website or portal issue", "Account and login", "Investment information", "Resident company services", "Media and press", "Other"];

/** Public helpdesk ticket / complaint / feedback — creates a case staff see in /admin/helpdesk. */
export function PublicTicketForm({ defaultKind = "ticket" }: { defaultKind?: "ticket" | "complaint" }) {
  const [kind, setKind] = useState<CaseKind>(defaultKind);
  const [v, setV] = useState({ name: "", email: "", org: "", phone: "", category: categories[0], priority: "normal" as Priority, subject: "", body: "" });
  const [files, setFiles] = useState<{ name: string; sizeKb: number }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ ref: string; email: string } | null>(null);

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  const inp = (err?: string) => cn("h-11 w-full border bg-white px-3 text-[15px] focus:border-ink focus:outline-none", err ? "border-danger" : "border-rule");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (v.name.trim().length < 2) er.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = "Enter a valid email address";
    if (v.subject.trim().length < 4) er.subject = "Enter a subject";
    if (v.body.trim().length < 15) er.body = "Please describe the issue (at least 15 characters)";
    setErrors(er);
    if (Object.keys(er).length) return;
    const rec = createCase({
      kind,
      title: v.subject,
      owner: { id: `public:${v.email.toLowerCase()}`, name: v.name, email: v.email, org: v.org || undefined },
      category: v.category,
      priority: v.priority,
      fields: [
        { label: "Category", value: v.category },
        { label: "Description", value: v.body },
        ...(v.phone ? [{ label: "Phone", value: v.phone }] : []),
        { label: "Channel", value: "Website" },
      ],
      documents: files.map((f) => f.name),
    });
    setDone({ ref: rec.ref, email: v.email });
  }

  if (done)
    return (
      <div className="border border-rule bg-white p-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-success">{kind === "complaint" ? "Complaint received" : "Ticket submitted"}</p>
        <p className="mt-4 font-serif text-[clamp(28px,2.9vw,40px)] font-semibold tabular">{done.ref}</p>
        <p className="mt-3 text-[15px] text-ink-soft">Keep this reference. A confirmation would be sent to {done.email}. Our target first response time is one working day.</p>
        <div className="mt-6 flex flex-wrap gap-6">
          <Link href={`/track?ref=${done.ref}&email=${encodeURIComponent(done.email)}`} className="font-medium text-primary underline underline-offset-4">Track this ticket</Link>
          <button className="font-medium text-ink-soft underline underline-offset-4" onClick={() => { setDone(null); setV({ ...v, subject: "", body: "" }); setFiles([]); }}>Submit another</button>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <fieldset>
        <legend className="text-[13px] font-medium">Type</legend>
        <div className="mt-2 grid grid-cols-2 border border-rule">
          {([["ticket", "Support request"], ["complaint", "Complaint or feedback"]] as const).map(([k, l]) => (
            <label key={k} className={cn("flex cursor-pointer items-center justify-center gap-2 py-3 text-[14px] first:border-r first:border-rule", kind === k ? "bg-ink text-white" : "hover:bg-paper")}>
              <input type="radio" name="kind" className="sr-only" checked={kind === k} onChange={() => setKind(k)} />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        {([["name", "Full name", true], ["email", "Email", true], ["org", "Organisation", false], ["phone", "Phone", false]] as const).map(([k, l, req]) => (
          <label key={k} className="grid gap-1.5 text-[13px] font-medium">
            <span>{l}{req && <span className="text-danger"> *</span>}</span>
            <input className={inp(errors[k])} type={k === "email" ? "email" : "text"} value={v[k]} onChange={set(k)} aria-invalid={!!errors[k]} />
            {errors[k] && <span className="text-[12px] font-normal text-danger">{errors[k]}</span>}
          </label>
        ))}
        <label className="grid gap-1.5 text-[13px] font-medium">
          Category
          <select className={inp()} value={v.category} onChange={set("category")}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[13px] font-medium">
          Priority
          <select className={inp()} value={v.priority} onChange={set("priority")}>
            {["low", "normal", "high", "urgent"].map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
          </select>
        </label>
      </div>
      <label className="grid gap-1.5 text-[13px] font-medium">
        <span>Subject <span className="text-danger">*</span></span>
        <input className={inp(errors.subject)} value={v.subject} onChange={set("subject")} aria-invalid={!!errors.subject} />
        {errors.subject && <span className="text-[12px] font-normal text-danger">{errors.subject}</span>}
      </label>
      <label className="grid gap-1.5 text-[13px] font-medium">
        <span>Description <span className="text-danger">*</span></span>
        <textarea rows={6} className={cn(inp(errors.body), "h-auto py-2.5")} value={v.body} onChange={set("body")} aria-invalid={!!errors.body} />
        {errors.body && <span className="text-[12px] font-normal text-danger">{errors.body}</span>}
      </label>
      <div>
        <p className="mb-2 text-[13px] font-medium">Attachments (optional)</p>
        <FileDrop files={files} onChange={setFiles} />
      </div>
      <button className="h-12 bg-primary px-8 text-[15px] font-medium text-white hover:bg-ink">Submit {kind === "complaint" ? "complaint" : "ticket"} →</button>
    </form>
  );
}
