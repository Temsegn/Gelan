"use client";

import { useState } from "react";
import { useSession } from "@/components/portal/session";
import { Btn, fmtDateTime, PageHeader, Textarea } from "@/components/portal/ui";
import { cn } from "@/lib/utils";
import { staffChannels } from "@/mocks/data/portal";

export default function Page() {
  const user = useSession();
  const [channels, setChannels] = useState(staffChannels);
  const [active, setActive] = useState(channels[0].id);
  const [body, setBody] = useState("");
  const ch = channels.find((c) => c.id === active)!;
  return (
    <div>
      <PageHeader title="Staff messages" description="Internal channels for staff communication." />
      <div className="grid min-h-[520px] border border-rule bg-white md:grid-cols-[240px_1fr]">
        <ul className="border-b border-rule md:border-b-0 md:border-r">
          {channels.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => setActive(c.id)} className={cn("w-full border-l-2 px-4 py-3 text-left text-[14px]", active === c.id ? "border-primary bg-primary-tint font-medium" : "border-transparent hover:bg-paper")}>
                # {c.name}
                <span className="block text-[12px] text-muted">{c.messages.length} messages</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-col">
          <p className="border-b border-rule px-5 py-3 text-[14px] font-semibold"># {ch.name}</p>
          <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {ch.messages.map((m, i) => (
              <li key={i}>
                <p className="text-[13px]"><span className="font-semibold">{m.by}</span> <span className="text-subtle">{fmtDateTime(m.at)}</span></p>
                <p className="mt-0.5 text-[14px]">{m.body}</p>
              </li>
            ))}
          </ul>
          <form
            className="flex gap-3 border-t border-rule p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!body.trim()) return;
              setChannels(channels.map((c) => (c.id === active ? { ...c, messages: [...c.messages, { by: user.name, at: new Date().toISOString(), body: body.trim() }] } : c)));
              setBody("");
            }}
          >
            <label htmlFor="sm" className="sr-only">Message</label>
            <Textarea id="sm" rows={1} value={body} onChange={(e) => setBody(e.target.value)} placeholder={`Message #${ch.name}`} className="min-h-10" />
            <Btn type="submit" variant="ink">Send</Btn>
          </form>
        </div>
      </div>
    </div>
  );
}
