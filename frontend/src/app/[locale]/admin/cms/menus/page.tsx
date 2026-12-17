"use client";

import { ArrowDown, ArrowUp, ChevronRight, GripVertical } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Btn, PageHeader, Panel } from "@/components/portal/ui";
import { mainNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

export default function Page() {
  const [items, setItems] = useState(mainNav.map((n) => ({ id: n.id, label: n.label.en, children: n.groups.flatMap((g) => g.links.map((l) => l.label.en)), visible: !n.utility })));
  const [open, setOpen] = useState<string | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    setItems(next);
  };
  return (
    <div>
      <PageHeader title="Menu builder" description="Order and visibility of the main navigation. Drag items or use the arrows. Changes go live after publishing." actions={<Btn onClick={() => toast.success("Navigation published")}>Publish menu</Btn>} />
      <Panel title="Main navigation">
        <ul className="divide-y divide-rule border border-rule">
          {items.map((it, i) => (
            <li
              key={it.id}
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }}
              className={cn("bg-white", drag === i && "opacity-50")}
            >
              <div className="flex items-center gap-3 px-3 py-2.5">
                <GripVertical aria-hidden className="size-4 cursor-grab text-subtle" />
                <button type="button" onClick={() => setOpen(open === it.id ? null : it.id)} aria-expanded={open === it.id} className="flex flex-1 items-center gap-2 text-left text-[14px] font-medium">
                  <ChevronRight className={cn("size-4 text-subtle transition-transform", open === it.id && "rotate-90")} />
                  {it.label}
                  <span className="text-[12px] font-normal text-muted">{it.children.length} links</span>
                </button>
                <label className="flex items-center gap-2 text-[12px] text-muted">
                  <input type="checkbox" checked={it.visible} onChange={() => setItems(items.map((x) => (x.id === it.id ? { ...x, visible: !x.visible } : x)))} className="accent-[var(--gg-primary)]" />
                  In main bar
                </label>
                <button type="button" aria-label={`Move ${it.label} up`} onClick={() => move(i, i - 1)} className="grid size-7 place-items-center hover:bg-paper"><ArrowUp className="size-3.5" /></button>
                <button type="button" aria-label={`Move ${it.label} down`} onClick={() => move(i, i + 1)} className="grid size-7 place-items-center hover:bg-paper"><ArrowDown className="size-3.5" /></button>
              </div>
              {open === it.id && (
                <ul className="border-t border-rule bg-paper/50 py-1 pl-14 pr-4">
                  {it.children.map((c) => (
                    <li key={c} className="py-1.5 text-[13px] text-ink-soft">{c}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
