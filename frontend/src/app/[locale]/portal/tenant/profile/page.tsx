"use client";

import { useState } from "react";
import { useSession } from "@/components/portal/session";
import { Btn, Field, FileDrop, Input, PageHeader, Panel, Skeleton, Status, Textarea } from "@/components/portal/ui";
import { createCase, useDB } from "@/lib/db/store";
import { getSector } from "@/mocks/data/sectors";
import { tenants } from "@/mocks/data/content";

/** Company profile edits are submitted for administrative approval before going public. */
export default function Page() {
  const db = useDB();
  const user = useSession();
  const tenant = tenants.find((t) => t.id === user.tenantId);
  const [desc, setDesc] = useState(tenant?.description.en ?? "");
  const [website, setWebsite] = useState(tenant?.website ?? "");
  const [email, setEmail] = useState(tenant?.email ?? user.email);
  const [phone, setPhone] = useState(tenant?.phone ?? user.phone ?? "");
  const [products, setProducts] = useState("");
  const [logo, setLogo] = useState<{ name: string; sizeKb: number }[]>([]);
  if (!db) return <Skeleton />;
  const pending = db.cases.filter((c) => c.kind === "profile-update" && c.ownerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const open = pending.find((c) => c.status === "pending");

  return (
    <div>
      <PageHeader title="Company profile" description="This profile appears in the public Company Directory. Changes are reviewed by Resident Company Services before publication." />
      {open && (
        <div role="status" className="mb-6 flex items-center justify-between gap-4 border-l-2 border-warning bg-warning/5 px-5 py-4 text-[14px]">
          <span>
            <span className="block font-medium">Changes pending approval</span>
            <span className="text-muted">{open.ref} submitted — the public profile still shows the approved version.</span>
          </span>
          <Status s={open.status} />
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel title="Public profile">
          <form
            className="grid gap-5 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              createCase({
                kind: "profile-update",
                title: `${tenant?.name ?? user.org} — profile update`,
                owner: { id: user.id, name: user.name, email: user.email, org: user.org },
                fields: [
                  { label: "Description", value: desc },
                  { label: "Website", value: website },
                  { label: "Public email", value: email },
                  { label: "Public phone", value: phone },
                  ...(products ? [{ label: "Products", value: products }] : []),
                ],
                documents: logo.map((l) => l.name),
                status: "pending",
              });
            }}
          >
            <Field label="Company name" htmlFor="c-n" hint="Contact Resident Company Services to change the legal name">
              <Input id="c-n" value={tenant?.name ?? ""} disabled />
            </Field>
            <Field label="Industrial sector" htmlFor="c-s">
              <Input id="c-s" value={getSector(tenant?.sector ?? "")?.name.en ?? ""} disabled />
            </Field>
            <Field label="Business description" htmlFor="c-d" className="sm:col-span-2">
              <Textarea id="c-d" rows={5} value={desc} onChange={(e) => setDesc(e.target.value)} />
            </Field>
            <Field label="Products (comma-separated)" htmlFor="c-p" className="sm:col-span-2">
              <Input id="c-p" value={products} onChange={(e) => setProducts(e.target.value)} placeholder="e.g. Pasta, Flour, Biscuits" />
            </Field>
            <Field label="Website" htmlFor="c-w">
              <Input id="c-w" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
            </Field>
            <Field label="Public email" htmlFor="c-e">
              <Input id="c-e" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Public telephone" htmlFor="c-t">
              <Input id="c-t" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field label="Logo and photographs" className="sm:col-span-2">
              <FileDrop files={logo} onChange={setLogo} accept=".png,.jpg,.jpeg,.svg" hint="PNG, JPG or SVG" />
            </Field>
            <div className="sm:col-span-2">
              <Btn type="submit" variant="ink" disabled={!!open}>
                Submit for approval
              </Btn>
            </div>
          </form>
        </Panel>
        <Panel title="Change history">
          {pending.length === 0 ? (
            <p className="text-[14px] text-muted">No changes submitted.</p>
          ) : (
            <ul className="divide-y divide-rule">
              {pending.map((c) => (
                <li key={c.ref} className="flex items-center justify-between gap-3 py-3 text-[14px]">
                  <span className="tabular">{c.ref}</span>
                  <Status s={c.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
