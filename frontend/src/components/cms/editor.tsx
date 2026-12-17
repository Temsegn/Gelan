"use client";

import { Bold, Heading2, Italic, Link2, List, ListOrdered, Quote, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/components/portal/session";
import { Btn, Field, fmtDateTime, Input, Modal, PageHeader, Panel, Select, Status, TabBar, Textarea } from "@/components/portal/ui";
import { canWith } from "@/lib/auth/access";
import { localeMeta, locales } from "@/i18n/routing";
import { saveContent, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import type { ContentItem, ContentStatus } from "@/mocks/data/portal";

const types: ContentItem["type"][] = ["page", "news", "announcement", "event", "tender", "faq", "banner"];

/** Minimal rich-text editor (contentEditable). Swappable for Tiptap without changing the stored HTML. */
function RichText({ value, onChange, lang }: { value: string; onChange: (html: string) => void; lang: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, [value, lang]);
  const cmd = (c: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(c, false, arg);
    onChange(ref.current?.innerHTML ?? "");
  };
  const tools: [React.ComponentType<{ className?: string }>, string, () => void][] = [
    [Heading2, "Heading", () => cmd("formatBlock", "h2")],
    [Bold, "Bold", () => cmd("bold")],
    [Italic, "Italic", () => cmd("italic")],
    [List, "Bulleted list", () => cmd("insertUnorderedList")],
    [ListOrdered, "Numbered list", () => cmd("insertOrderedList")],
    [Quote, "Quote", () => cmd("formatBlock", "blockquote")],
    [Link2, "Link", () => {
      const url = prompt("Link URL");
      if (url) cmd("createLink", url);
    }],
    [Undo2, "Undo", () => cmd("undo")],
  ];
  return (
    <div className="border border-rule-strong focus-within:border-ink">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-0.5 border-b border-rule bg-paper/60 p-1">
        {tools.map(([Icon, label, fn]) => (
          <button key={label} type="button" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={fn} className="grid size-8 place-items-center text-ink-soft hover:bg-white hover:text-ink">
            <Icon className="size-4" />
          </button>
        ))}
      </div>
      <div
        ref={ref}
        lang={lang}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Body"
        onInput={() => onChange(ref.current?.innerHTML ?? "")}
        className="prose-cms min-h-[280px] px-4 py-3 text-[15px] leading-relaxed outline-none"
      />
    </div>
  );
}

export function ContentEditor({ item }: { item?: ContentItem }) {
  const user = useSession();
  const router = useRouter();
  const [doc, setDoc] = useState<ContentItem>(
    item ?? {
      id: `c-${Date.now()}`,
      type: "news",
      title: "",
      slug: "",
      status: "draft",
      authorId: user.id,
      updatedAt: new Date().toISOString(),
      locales: { en: true, am: false, om: false, so: false, aa: false, ti: false },
      body: { en: "" },
      versions: [],
    },
  );
  const [lang, setLang] = useState("en");
  const [titles, setTitles] = useState<Record<string, string>>({ en: item?.title ?? "" });
  const [seo, setSeo] = useState({ title: "", description: "" });
  const [preview, setPreview] = useState(false);
  const [history, setHistory] = useState(false);
  const db = useDB();
  const isApprover = canWith(db, user.role, "cms", "approve");

  const html = doc.body[lang] ?? "";
  const setHtml = (h: string) => setDoc((d) => ({ ...d, body: { ...d.body, [lang]: h }, locales: { ...d.locales, [lang]: h.replace(/<[^>]+>/g, "").trim().length > 0 } }));

  const persist = (note: string, status?: ContentStatus) => {
    if (!titles.en?.trim()) {
      setLang("en");
      toast.error("An English title is required");
      return;
    }
    const next = { ...doc, title: titles.en.trim(), slug: doc.slug || titles.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") };
    saveContent(next, user, note, status);
    setDoc({ ...next, status: status ?? next.status });
    toast.success(status ? `Status: ${status.replace("-", " ")}` : "Saved");
    if (!item) router.push(`/admin/cms/${next.id}`);
  };

  const actions: { label: string; status?: ContentStatus; note: string; show: boolean; variant?: "primary" | "outline" | "danger" | "ink" }[] = [
    { label: "Save draft", note: "Edited", show: true, variant: "outline" },
    { label: "Submit for review", status: "in-review", note: "Submitted for review", show: doc.status === "draft", variant: "ink" },
    { label: "Return to draft", status: "draft", note: "Returned for changes", show: isApprover && doc.status === "in-review", variant: "danger" },
    { label: "Approve", status: "approved", note: "Approved", show: isApprover && doc.status === "in-review", variant: "primary" },
    { label: "Publish", status: "published", note: "Published", show: isApprover && (doc.status === "approved" || doc.status === "archived"), variant: "primary" },
    { label: "Archive", status: "archived", note: "Archived", show: isApprover && doc.status === "published", variant: "outline" },
  ];

  return (
    <div>
      <PageHeader
        back={{ href: "/admin/cms", label: "Content" }}
        title={item ? titles.en || "Untitled" : "New content"}
        description={item ? `${doc.type} · /${doc.slug} · last updated ${fmtDateTime(doc.updatedAt)}` : "Create content in English first, then add translations."}
        actions={
          <>
            <Status s={doc.status} />
            <Btn variant="outline" onClick={() => setPreview(!preview)}>{preview ? "Close preview" : "Preview"}</Btn>
            {item && <Btn variant="ghost" onClick={() => setHistory(true)}>History ({doc.versions.length})</Btn>}
          </>
        }
      />

      <div className={cn("grid gap-6", preview ? "xl:grid-cols-2" : "xl:grid-cols-[minmax(0,1fr)_340px]")}>
        <Panel>
          <TabBar
            active={lang}
            onChange={setLang}
            tabs={locales.map((l) => ({ id: l, label: `${localeMeta[l].native}${doc.locales[l] ? " ✓" : ""}` }))}
          />
          {lang !== "en" && !doc.locales[lang] && <p className="mb-4 border-l-2 border-warning bg-warning/5 px-4 py-2 text-[13px]">No {localeMeta[lang as keyof typeof localeMeta].label} translation yet. Visitors see English with a notice.</p>}
          <div className="space-y-5">
            <Field label={`Title (${localeMeta[lang as keyof typeof localeMeta].label})`} htmlFor="cm-t" required={lang === "en"}>
              <Input id="cm-t" lang={lang} value={titles[lang] ?? ""} onChange={(e) => setTitles({ ...titles, [lang]: e.target.value })} />
            </Field>
            <Field label="Body">
              <RichText key={lang} lang={lang} value={html} onChange={setHtml} />
            </Field>
          </div>
        </Panel>

        {preview ? (
          <Panel title="Preview — as it will appear on the website" bodyClass="p-0">
            <article lang={lang} className="max-h-[720px] overflow-y-auto px-8 py-10">
              <p className="eyebrow">{doc.type}</p>
              <h1 className="mt-4 text-[34px]">{titles[lang] || titles.en || "Untitled"}</h1>
              <div className="prose-cms mt-6 text-[16px] leading-relaxed text-ink-soft" dangerouslySetInnerHTML={{ __html: html || doc.body.en || "<p class='text-muted'>No content yet.</p>" }} />
            </article>
          </Panel>
        ) : (
          <div className="space-y-6">
            <Panel title="Workflow">
              <ol className="mb-5 flex items-center gap-1 text-[11px] uppercase tracking-[0.06em]">
                {(["draft", "in-review", "approved", "published"] as ContentStatus[]).map((s, i, arr) => {
                  const idx = arr.indexOf(doc.status);
                  return (
                    <li key={s} className={cn("flex-1 border-t-2 pt-1.5", i <= idx ? "border-primary text-ink" : "border-rule text-subtle")}>
                      {s.replace("-", " ")}
                    </li>
                  );
                })}
              </ol>
              <div className="flex flex-col gap-2">
                {actions.filter((a) => a.show).map((a) => (
                  <Btn key={a.label} variant={a.variant} onClick={() => persist(a.note, a.status)}>
                    {a.label}
                  </Btn>
                ))}
              </div>
              {!isApprover && <p className="mt-3 text-[12px] text-muted">Approval and publishing require the Content Approver role.</p>}
            </Panel>
            <Panel title="Settings">
              <div className="space-y-4">
                <Field label="Content type" htmlFor="cm-ty">
                  <Select id="cm-ty" value={doc.type} onChange={(e) => setDoc({ ...doc, type: e.target.value as ContentItem["type"] })} options={types} />
                </Field>
                <Field label="URL slug" htmlFor="cm-sl" hint="Lowercase words separated by hyphens">
                  <Input id="cm-sl" value={doc.slug} onChange={(e) => setDoc({ ...doc, slug: e.target.value })} />
                </Field>
              </div>
            </Panel>
            <Panel title="SEO & sharing">
              <div className="space-y-4">
                <Field label="Meta title" htmlFor="cm-mt" hint={`${(seo.title || titles.en || "").length}/60`}>
                  <Input id="cm-mt" value={seo.title} placeholder={titles.en} onChange={(e) => setSeo({ ...seo, title: e.target.value })} />
                </Field>
                <Field label="Meta description" htmlFor="cm-md" hint={`${seo.description.length}/160`}>
                  <Textarea id="cm-md" rows={3} value={seo.description} onChange={(e) => setSeo({ ...seo, description: e.target.value })} />
                </Field>
                <div className="border border-rule p-3 text-[13px]">
                  <p className="text-[#1a0dab]">{(seo.title || titles.en || "Untitled").slice(0, 60)} — Gelan Gura Industrial Park</p>
                  <p className="text-[#006621]">gelangura.example/{lang}/{doc.slug}</p>
                  <p className="text-muted">{seo.description || "Add a description for search results."}</p>
                </div>
              </div>
            </Panel>
          </div>
        )}
      </div>

      <Modal open={history} onOpenChange={setHistory} title="Version history" description="Every save creates a version. Restoring creates a new version.">
        <ol className="divide-y divide-rule border-y border-rule">
          {[...doc.versions].reverse().map((v, i) => (
            <li key={v.v} className="flex items-center justify-between gap-4 py-3 text-[14px]">
              <span>
                <span className="block font-medium">Version {v.v} — {v.note}</span>
                <span className="text-[12px] text-muted">{v.by} · {fmtDateTime(v.at)}</span>
              </span>
              {i === 0 ? (
                <span className="text-[12px] text-subtle">Current</span>
              ) : (
                <Btn size="sm" variant="outline" onClick={() => { persist(`Restored version ${v.v}`); setHistory(false); }}>Restore</Btn>
              )}
            </li>
          ))}
        </ol>
      </Modal>
    </div>
  );
}
