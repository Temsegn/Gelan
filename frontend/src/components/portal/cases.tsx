"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { canWith, caseVisible, moduleOfCase } from "@/lib/auth/access";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { caseKinds, isClosed, slaState, statusLabel, type CaseKind, type CaseRecord } from "@/lib/cases";
import { demoUsers, getUser, isStaff } from "@/lib/auth/roles";
import { addDocuments, addMessage, assignCase, caseHref, transitionCase, useDB } from "@/lib/db/store";
import { cn } from "@/lib/utils";
import { useSession } from "./session";
import { Btn, DataTable, DL, DocList, Field, FileDrop, fmtDate, fmtDateTime, PageHeader, Panel, PriorityTag, Select, Skeleton, Status, Textarea, Thread, Timeline, type Column, type Filter } from "./ui";

export type Viewer = "owner" | "staff" | "counterpart";

export const kindLabel = (k: CaseKind) => caseKinds[k].label;

export function SlaTag({ c }: { c: CaseRecord }) {
  const s = slaState(c);
  const map = { ok: ["On track", "text-muted"], "due-soon": ["Due soon", "text-warning"], breached: ["SLA breached", "text-danger"], met: ["SLA met", "text-success"] } as const;
  return <span className={cn("text-[12px] font-medium", map[s][1])}>{map[s][0]}</span>;
}

/** Generic case list used by every portal and queue. */
export function CaseTable({
  cases,
  viewer,
  showOwner,
  showKind,
  showAssignee,
  exportName,
  initialFilters,
  extraFilters = [],
}: {
  cases: CaseRecord[];
  viewer: Viewer;
  showOwner?: boolean;
  showKind?: boolean;
  showAssignee?: boolean;
  exportName?: string;
  initialFilters?: Record<string, string>;
  extraFilters?: Filter<CaseRecord>[];
}) {
  const db = useDB();
  const user = useSession();
  const statuses = Array.from(new Set(cases.map((c) => c.status)));
  const kinds = Array.from(new Set(cases.map((c) => c.kind)));
  const cols: Column<CaseRecord>[] = [
    { key: "ref", header: "Reference", cell: (c) => <span className="tabular">{c.ref}</span>, value: (c) => c.ref, sortable: true, className: "whitespace-nowrap" },
    {
      key: "title",
      header: "Subject",
      cell: (c) => (
        <span>
          <span className="block">{c.title}</span>
          {c.category && <span className="text-[12px] text-muted">{c.category}</span>}
        </span>
      ),
      value: (c) => c.title,
    },
  ];
  if (showKind) cols.push({ key: "kind", header: "Type", cell: (c) => kindLabel(c.kind), value: (c) => kindLabel(c.kind) });
  if (showOwner) cols.push({ key: "owner", header: "From", cell: (c) => <span><span className="block">{c.ownerOrg ?? c.ownerName}</span>{c.ownerOrg && <span className="text-[12px] text-muted">{c.ownerName}</span>}</span>, value: (c) => `${c.ownerOrg ?? ""} ${c.ownerName}` });
  if (showAssignee) cols.push({ key: "assignee", header: "Assigned", cell: (c) => getUser(c.assigneeId ?? "")?.name ?? <span className="text-subtle">Unassigned</span>, value: (c) => getUser(c.assigneeId ?? "")?.name ?? "" });
  if (viewer === "staff") cols.push({ key: "priority", header: "Priority", cell: (c) => <PriorityTag p={c.priority} />, value: (c) => c.priority ?? "" });
  cols.push({ key: "status", header: "Status", cell: (c) => <Status s={c.status} />, value: (c) => c.status, sortable: true });
  if (viewer === "staff") cols.push({ key: "sla", header: "SLA", cell: (c) => <SlaTag c={c} />, value: (c) => slaState(c) });
  cols.push({ key: "received", header: "Received", hidden: true, cell: (c) => <span className="whitespace-nowrap text-muted">{fmtDate(c.createdAt)}</span>, value: (c) => c.createdAt, sortable: true });
  cols.push({ key: "updated", header: "Updated", cell: (c) => <span className="whitespace-nowrap text-muted">{fmtDate(c.updatedAt)}</span>, value: (c) => c.updatedAt, sortable: true });

  const filters: Filter<CaseRecord>[] = [{ key: "status", label: "Status", options: statuses, match: (c, v) => c.status === v }];
  if (showKind && kinds.length > 1) filters.push({ key: "kind", label: "Type", options: kinds, match: (c, v) => c.kind === v });
  if (viewer === "staff") filters.push({ key: "priority", label: "Priority", options: ["low", "normal", "high", "urgent"], match: (c, v) => c.priority === v });

  // Staff only see records inside their permissions and department scope.
  const rows = viewer === "staff" ? cases.filter((c) => caseVisible(db, user.role, c)) : cases;
  const mod = rows[0] ? moduleOfCase(rows[0]) : null;
  const canAssign = viewer === "staff" && !!mod && canWith(db, user.role, mod, "assign");
  const canExport = viewer !== "staff" || (!!mod && canWith(db, user.role, mod, "export"));

  return (
    <DataTable
      rows={[...rows].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))}
      columns={cols}
      filters={[...filters, ...extraFilters]}
      rowHref={(c) => caseHref(c, viewer)}
      getRowId={(c) => c.ref}
      searchPlaceholder="Search reference, subject or company"
      exportName={exportName}
      canExport={canExport}
      initialFilters={initialFilters}
      dateRange={viewer === "staff" ? { label: "Received", value: (c) => c.createdAt } : undefined}
      bulkActions={
        canAssign
          ? [
              {
                label: "Assign to me",
                icon: UserPlus,
                confirm: "Assign the selected records to you?",
                run: (sel) => {
                  sel.filter((c) => !isClosed(c)).forEach((c) => assignCase(c.ref, user.id, user));
                  toast.success(`${sel.length} ${sel.length === 1 ? "record" : "records"} assigned to you`);
                },
              },
            ]
          : undefined
      }
    />
  );
}

/** Full case view. Owners see status, documents and thread; staff also get workflow actions. */
export function CaseDetail({ refId, viewer, back }: { refId: string; viewer: Viewer; back: { href: string; label: string } }) {
  const db = useDB();
  const user = useSession();
  if (!db) return <Skeleton />;
  const c = db.cases.find((x) => x.ref === refId);
  if (!c) notFound();
  // Access check: owners see their own, counterparts their received, staff everything.
  const allowed = viewer === "staff" ? isStaff(user.role) : viewer === "owner" ? c.ownerId === user.id : c.counterpartId === user.id;
  if (!allowed) notFound();

  const cfg = caseKinds[c.kind];
  const assignee = getUser(c.assigneeId ?? "");
  const closed = isClosed(c);

  return (
    <div>
      <PageHeader
        back={back}
        title={c.title}
        description={`${cfg.label} · ${c.ref} · submitted ${fmtDate(c.createdAt)}`}
        actions={
          <>
            <PriorityTag p={viewer === "staff" ? c.priority : undefined} />
            <Status s={c.status} />
          </>
        }
      />

      {c.status === "documents-requested" && viewer === "owner" && (
        <div role="status" className="mb-6 border-l-2 border-danger bg-danger/5 px-5 py-4 text-[14px]">
          <p className="font-medium">Action required</p>
          <p className="mt-1 text-muted">{c.history.at(-1)?.note ?? "The office requested additional documents."} Upload them below and send a message to the office.</p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Panel title="Details">
            <DL
              items={[
                ...(viewer !== "owner" ? [{ label: "Submitted by", value: `${c.ownerName}${c.ownerOrg ? ` — ${c.ownerOrg}` : ""}` }, { label: "Email", value: c.ownerEmail }] : []),
                ...(c.category ? [{ label: "Category", value: c.category }] : []),
                ...c.fields.map((f) => ({ label: f.label, value: f.value })),
              ]}
            />
          </Panel>

          <Panel title={`Documents (${c.documents.length})`}>
            <DocList docs={c.documents} />
            {(viewer === "owner" || viewer === "staff") && !closed && <UploadMore refId={c.ref} />}
          </Panel>

          <Panel title={viewer === "staff" ? "Conversation & internal notes" : viewer === "counterpart" ? "Conversation with buyer" : "Messages with the office"}>
            <Thread
              messages={c.messages}
              viewerSide={viewer === "owner" ? "customer" : "staff"}
              allowInternal={viewer === "staff"}
              onSend={closed && viewer !== "staff" ? undefined : (body, internal) => addMessage(c.ref, user, body, viewer === "owner" ? "customer" : "staff", internal)}
            />
          </Panel>
        </div>

        <div className="space-y-6">
          {viewer === "staff" && <StaffActions c={c} />}
          {viewer === "counterpart" && <CounterpartActions c={c} />}
          {viewer === "owner" && c.status === "pending" && c.kind === "leave" && (
            <Panel title="Actions">
              <Btn variant="danger" onClick={() => transitionCase(c.ref, "cancelled", user, "Cancelled by employee")}>
                Cancel request
              </Btn>
            </Panel>
          )}
          <Panel title="Status history">
            <Timeline history={c.history} statuses={cfg.statuses} />
          </Panel>
          <Panel title="Handling">
            <DL
              cols={1}
              items={[
                { label: "Department", value: c.department },
                { label: "Assigned officer", value: assignee ? `${assignee.name}` : "Not yet assigned" },
                { label: "Target response", value: c.dueAt ? fmtDateTime(c.dueAt) : "—" },
                { label: "Last update", value: fmtDateTime(c.updatedAt) },
              ]}
            />
          </Panel>
        </div>
      </div>
    </div>
  );
}

function UploadMore({ refId }: { refId: string }) {
  const user = useSession();
  const [files, setFiles] = useState<{ name: string; sizeKb: number }[]>([]);
  return (
    <div className="mt-5">
      <FileDrop files={files} onChange={setFiles} />
      {files.length > 0 && (
        <Btn
          className="mt-3"
          variant="ink"
          onClick={() => {
            addDocuments(refId, user, files);
            setFiles([]);
          }}
        >
          Upload {files.length} file{files.length > 1 ? "s" : ""}
        </Btn>
      )}
    </div>
  );
}

function StaffActions({ c }: { c: CaseRecord }) {
  const user = useSession();
  const cfg = caseKinds[c.kind];
  const [status, setStatus] = useState(c.status);
  const [note, setNote] = useState("");
  const [assignee, setAssignee] = useState(c.assigneeId ?? "");
  const staff = demoUsers.filter((u) => isStaff(u.role));
  const readOnly = user.role === "executive";

  return (
    <Panel title="Workflow actions">
      {readOnly ? (
        <p className="text-[14px] text-muted">Management view — read only.</p>
      ) : (
        <div className="space-y-5">
          <Field label="Change status" htmlFor="st">
            <Select id="st" value={status} onChange={(e) => setStatus(e.target.value)} options={cfg.statuses.map((s) => ({ value: s, label: statusLabel(s) }))} />
          </Field>
          <Field label="Note to customer (optional)" htmlFor="nt">
            <Textarea id="nt" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Shown in the status history" />
          </Field>
          <Btn
            variant="primary"
            disabled={status === c.status}
            onClick={() => {
              transitionCase(c.ref, status, user, note || undefined);
              setNote("");
            }}
          >
            Update status
          </Btn>
          <div className="border-t border-rule pt-5">
            <Field label="Assign to" htmlFor="as">
              <Select id="as" value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Select officer…" options={staff.map((s) => ({ value: s.id, label: `${s.name} — ${s.department}` }))} />
            </Field>
            <Btn className="mt-3" variant="outline" disabled={!assignee || assignee === c.assigneeId} onClick={() => assignCase(c.ref, assignee, user)}>
              Assign
            </Btn>
          </div>
        </div>
      )}
    </Panel>
  );
}

function CounterpartActions({ c }: { c: CaseRecord }) {
  const user = useSession();
  const options = c.kind === "connection" ? ["accepted", "declined"] : ["replied", "closed"];
  return (
    <Panel title="Respond">
      <p className="mb-4 text-[14px] text-muted">{c.kind === "connection" ? "Accept or decline this business connection request." : "Reply in the conversation, then mark the inquiry as replied or closed."}</p>
      <div className="flex flex-wrap gap-3">
        {options.map((s) => (
          <Btn key={s} variant={s === "declined" || s === "closed" ? "outline" : "primary"} disabled={c.status === s} onClick={() => transitionCase(c.ref, s, user)}>
            {statusLabel(s)}
          </Btn>
        ))}
      </div>
    </Panel>
  );
}

/** Small "recent" list for dashboards. */
export function CaseMiniList({ cases, viewer, empty = "Nothing here yet." }: { cases: CaseRecord[]; viewer: Viewer; empty?: string }) {
  if (!cases.length) return <p className="text-[14px] text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-rule">
      {cases.map((c) => (
        <li key={c.ref}>
          <CaseRow c={c} viewer={viewer} />
        </li>
      ))}
    </ul>
  );
}

function CaseRow({ c, viewer }: { c: CaseRecord; viewer: Viewer }) {
  return (
    <Link href={caseHref(c, viewer)} className="flex items-start justify-between gap-4 py-3 hover:bg-paper/60">
      <span className="min-w-0">
        <span className="block truncate text-[14px] font-medium">{c.title}</span>
        <span className="text-[12px] text-muted tabular">
          {c.ref} · {viewer === "staff" ? (c.ownerOrg ?? c.ownerName) + " · " : ""}
          {fmtDate(c.updatedAt)}
        </span>
      </span>
      <Status s={c.status} />
    </Link>
  );
}
