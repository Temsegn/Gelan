"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CaseTable } from "@/components/portal/cases";
import { useSession } from "@/components/portal/session";
import { Btn, Field, Input, PageHeader, Panel, Select, Skeleton, Textarea } from "@/components/portal/ui";
import { createCase, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import { leaveBalances } from "@/mocks/data/portal";

const types = ["Annual", "Sick", "Compassionate", "Maternity / paternity", "Unpaid"];

function workingDays(from: string, to: string) {
  if (!from || !to) return 0;
  let n = 0;
  for (let d = new Date(from); d <= new Date(to); d.setDate(d.getDate() + 1)) if (d.getDay() !== 0 && d.getDay() !== 6) n++;
  return n;
}

export default function Page() {
  const db = useDB();
  const user = useSession();
  const [type, setType] = useState("Annual");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const days = workingDays(from, to);
  const mine = useMemo(() => db?.cases.filter((c) => c.kind === "leave" && c.ownerId === user.id) ?? [], [db, user.id]);
  if (!db) return <Skeleton />;

  // Simple month calendar of the team's approved/pending leave
  const team = db.cases.filter((c) => c.kind === "leave" && ["approved", "pending"].includes(c.status));
  const month = new Date("2026-12-01");
  const daysIn = new Date(2026, 12, 0).getDate();
  const startPad = (month.getDay() + 6) % 7;
  const onLeave = (d: number) => {
    const iso = `2026-12-${String(d).padStart(2, "0")}`;
    return team.filter((c) => {
      const f = c.fields.find((x) => x.label === "From")?.value ?? "";
      const t = c.fields.find((x) => x.label === "To")?.value ?? "";
      return f <= iso && iso <= t;
    });
  };

  return (
    <div>
      <PageHeader title="Leave requests" description="Request leave, see balances and follow approvals." />
      <div className="mb-8 grid grid-cols-3 gap-px border border-rule bg-rule">
        {Object.entries(leaveBalances).map(([k, b]) => (
          <div key={k} className="bg-white p-5">
            <p className="text-[12px] uppercase tracking-[0.1em] text-subtle">{k} leave</p>
            <p className="mt-2 font-serif text-[28px] font-semibold tabular">{b.total - b.used}<span className="text-[15px] text-muted"> / {b.total} days</span></p>
            <div className="mt-3 h-1 bg-paper"><div className="h-1 bg-primary" style={{ width: `${(b.used / b.total) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-6">
          <CaseTable cases={mine} viewer="owner" />
          <Panel title="Team calendar — December 2026">
            <div className="grid grid-cols-7 gap-px border border-rule bg-rule text-[12px]">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d} className="bg-paper px-2 py-1.5 font-medium text-muted">{d}</div>
              ))}
              {Array.from({ length: startPad }).map((_, i) => <div key={`p${i}`} className="bg-white" />)}
              {Array.from({ length: daysIn }, (_, i) => i + 1).map((d) => {
                const who = onLeave(d);
                return (
                  <div key={d} className={cn("min-h-16 bg-white p-1.5", d === 17 && "outline-2 -outline-offset-2 outline-primary")}>
                    <span className="tabular text-muted">{d}</span>
                    {who.slice(0, 2).map((c) => (
                      <span key={c.ref} className={cn("mt-0.5 block truncate px-1 text-[11px]", c.status === "approved" ? "bg-primary-tint text-primary" : "bg-warning/10 text-warning")}>{c.ownerName.split(" ")[0]}</span>
                    ))}
                    {who.length > 2 && <span className="text-[11px] text-muted">+{who.length - 2}</span>}
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
        <Panel title="New leave request">
          <form
            className="space-y-5"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!from || !to || to < from) return setErr("Choose a valid date range");
              setErr("");
              createCase({ kind: "leave", title: `${type} leave — ${days} day${days === 1 ? "" : "s"}`, owner: { id: user.id, name: user.name, email: user.email, org: user.department }, category: type, fields: [{ label: "From", value: from }, { label: "To", value: to }, { label: "Working days", value: String(days) }, { label: "Reason", value: reason || "—" }], status: "pending" });
              toast.success("Leave request submitted to HR");
              setFrom("");
              setTo("");
              setReason("");
            }}
          >
            <Field label="Leave type" htmlFor="lv-t">
              <Select id="lv-t" options={types} value={type} onChange={(e) => setType(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="From" htmlFor="lv-f" required>
                <Input id="lv-f" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </Field>
              <Field label="To" htmlFor="lv-to" required error={err}>
                <Input id="lv-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-invalid={!!err} />
              </Field>
            </div>
            {days > 0 && <p className="text-[14px]"><span className="font-semibold tabular">{days}</span> working day{days === 1 ? "" : "s"}</p>}
            <Field label="Reason / handover notes" htmlFor="lv-r">
              <Textarea id="lv-r" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <Btn type="submit" variant="ink">Submit request</Btn>
          </form>
        </Panel>
      </div>
    </div>
  );
}
