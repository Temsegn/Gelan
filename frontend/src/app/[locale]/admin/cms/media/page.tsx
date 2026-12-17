"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FileDrop, Field, Input, Modal, PageHeader, Btn } from "@/components/portal/ui";
import { Photo } from "@/components/shared/photo";

const initial = [
  ["hero.jpg", "Aerial view of the park", "Banners"],
  ["infra-sheds.jpg", "Row of factory sheds", "Infrastructure"],
  ["infra-power.jpg", "Park substation", "Infrastructure"],
  ["sector-agro.jpg", "Food processing line", "Sectors"],
  ["sector-light.jpg", "Garment production floor", "Sectors"],
  ["news-phase2.jpg", "Engineers reviewing site plans", "News"],
  ["product-leather.jpg", "Leather briefcase", "Products"],
  ["infra-water.jpg", "Water reservoir", "Infrastructure"],
].map(([file, alt, folder], i) => ({ id: i, file, alt, folder, sizeKb: 300 + i * 120 }));

export default function Page() {
  const [items, setItems] = useState(initial);
  const [folder, setFolder] = useState("All");
  const [edit, setEdit] = useState<(typeof initial)[number] | null>(null);
  const [upload, setUpload] = useState<{ name: string; sizeKb: number }[]>([]);
  const folders = ["All", ...Array.from(new Set(items.map((i) => i.folder)))];
  const list = items.filter((i) => folder === "All" || i.folder === folder);
  return (
    <div>
      <PageHeader title="Media library" description="Images and documents used across the website. Alternative text is required for accessibility." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="mb-4 flex flex-wrap gap-2 text-[13px]">
            {folders.map((f) => (
              <button key={f} type="button" onClick={() => setFolder(f)} className={folder === f ? "h-8 border border-ink bg-ink px-3 text-white" : "h-8 border border-rule-strong bg-white px-3"}>{f}</button>
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-4">
            {list.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setEdit(m)} className="group block w-full text-left">
                  <Photo src={`/images/${m.file}`} alt={m.alt} available={false} ratio="4/3" placeholderLabel="Awaiting upload" brief={m.alt} />
                  <p className="mt-2 truncate text-[13px] font-medium group-hover:text-primary">{m.file}</p>
                  <p className="text-[12px] text-muted">{m.folder} · {m.sizeKb} KB</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4 border border-rule bg-white p-5">
          <p className="text-[14px] font-semibold">Upload</p>
          <FileDrop files={upload} onChange={setUpload} accept=".jpg,.jpeg,.png,.webp,.svg,.pdf" hint="Images are resized and converted to AVIF/WebP automatically" />
          <Btn variant="ink" disabled={!upload.length} onClick={() => { setItems([...upload.map((u, i) => ({ id: Date.now() + i, file: u.name, alt: "", folder: folder === "All" ? "Uploads" : folder, sizeKb: u.sizeKb })), ...items]); setUpload([]); toast.success("Uploaded — add alternative text"); }}>Upload to library</Btn>
        </div>
      </div>
      <Modal open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.file ?? ""}>
        {edit && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setItems(items.map((i) => (i.id === edit.id ? { ...i, alt: String(f.get("alt")) } : i))); setEdit(null); toast.success("Saved"); }}>
            <Field label="Alternative text" htmlFor="alt" required hint="Describe the image for screen-reader users">
              <Input id="alt" name="alt" defaultValue={edit.alt} required />
            </Field>
            <div className="flex justify-between">
              <Btn type="submit" variant="ink">Save</Btn>
              <Btn type="button" variant="danger" onClick={() => { setItems(items.filter((i) => i.id !== edit.id)); setEdit(null); }}>Delete</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
