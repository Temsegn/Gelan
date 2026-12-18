"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { createCase } from "@/lib/db/store";
import { cn } from "@/lib/utils";

/** Buyer → manufacturer inquiry. Creates a product-inquiry case that appears in the supplier portal inbox. */
export function B2BInquiryForm({ counterpartId, company, product }: { counterpartId: string; company: string; product?: string }) {
  const [v, setV] = useState({ name: "", email: "", org: "", country: "", qty: "", message: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  const inp = (bad?: string) => cn("h-10 w-full border bg-white px-3 text-[14px] focus:border-ink focus:outline-none", bad ? "border-danger" : "border-rule");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (v.name.trim().length < 2) er.name = "Required";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = "Valid email required";
    if (v.message.trim().length < 10) er.message = "Please add a short message";
    setErr(er);
    if (Object.keys(er).length) return;
    const rec = createCase({
      kind: "product-inquiry",
      title: product ? `Inquiry: ${product}` : `Business inquiry to ${company}`,
      owner: { id: `public:${v.email.toLowerCase()}`, name: v.name, email: v.email, org: v.org || undefined },
      counterpartId,
      category: product ? "Product" : "Company",
      fields: [
        ...(product ? [{ label: "Product", value: product }] : []),
        { label: "Supplier", value: company },
        ...(v.qty ? [{ label: "Quantity", value: v.qty }] : []),
        ...(v.country ? [{ label: "Country", value: v.country }] : []),
        { label: "Message", value: v.message },
      ],
    });
    setDone(rec.ref);
  }

  if (done)
    return (
      <div className="bg-primary p-7 text-white">
        <p className="text-[12px] uppercase tracking-[0.12em] text-white/70">Inquiry sent</p>
        <p className="mt-3 font-serif text-[clamp(22px,2.2vw,28px)] font-semibold tabular">{done}</p>
        <p className="mt-3 text-[14px] text-white/80">{company} receives your inquiry in the marketplace portal and will reply by email.</p>
        <Link href={`/track?ref=${done}&email=${encodeURIComponent(v.email)}`} className="mt-5 inline-block text-[14px] font-medium underline underline-offset-4">Track this inquiry</Link>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="border border-rule bg-white p-6">
      <p className="eyebrow">{product ? "Inquire about this product" : `Contact ${company}`}</p>
      <div className="mt-5 grid gap-4">
        {([["name", "Your name"], ["email", "Email"], ["org", "Company"], ["country", "Country"], ["qty", product ? "Quantity required" : "Subject"]] as const).map(([k, l]) => (
          <label key={k} className="grid gap-1 text-[12px] font-medium">
            {l}
            <input className={inp(err[k])} type={k === "email" ? "email" : "text"} value={v[k]} onChange={set(k)} aria-invalid={!!err[k]} />
            {err[k] && <span className="font-normal text-danger">{err[k]}</span>}
          </label>
        ))}
        <label className="grid gap-1 text-[12px] font-medium">
          Message
          <textarea rows={4} className={cn(inp(err.message), "h-auto py-2")} value={v.message} onChange={set("message")} aria-invalid={!!err.message} />
          {err.message && <span className="font-normal text-danger">{err.message}</span>}
        </label>
        <button className="h-11 bg-primary text-[14px] font-medium text-white hover:bg-ink">Send inquiry →</button>
        <p className="text-[12px] text-muted">Registered buyers can manage inquiries in the B2B portal. <Link href="/register?type=buyer" className="text-primary underline">Register</Link></p>
      </div>
    </form>
  );
}
