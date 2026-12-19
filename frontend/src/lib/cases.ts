/**
 * The "case" model. Every workflow in the platform — investment inquiries and applications,
 * tenant service requests, helpdesk tickets, leave requests, B2B inquiries, connection requests
 * and profile approvals — is a case with a reference, a status history, documents and a thread.
 * One model gives one timeline, one thread and one queue across all portals.
 */

export type CaseKind =
  | "investment-inquiry"
  | "investment-application"
  | "utility-request"
  | "maintenance-request"
  | "service-request"
  | "complaint"
  | "ticket"
  | "leave"
  | "product-inquiry"
  | "connection"
  | "profile-update";

export type Priority = "low" | "normal" | "high" | "urgent";
export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export interface CaseHistory {
  status: string;
  at: string;
  by: string;
  note?: string;
}
export interface CaseMessage {
  id: string;
  at: string;
  byId: string;
  byName: string;
  side: "customer" | "staff";
  body: string;
  internal?: boolean;
}
export interface CaseDocument {
  name: string;
  sizeKb: number;
  uploadedAt: string;
  by: string;
}

export interface CaseRecord {
  ref: string;
  kind: CaseKind;
  title: string;
  status: string;
  ownerId: string;
  ownerName: string;
  ownerOrg?: string;
  ownerEmail: string;
  category?: string;
  priority?: Priority;
  department?: string;
  assigneeId?: string;
  /** For B2B inquiries / connections: the receiving party's user id. */
  counterpartId?: string;
  createdAt: string;
  updatedAt: string;
  dueAt?: string;
  fields: { label: string; value: string }[];
  documents: CaseDocument[];
  history: CaseHistory[];
  messages: CaseMessage[];
}

interface KindConfig {
  label: string;
  prefix: string;
  statuses: string[];
  /** Statuses that mean the case is finished. */
  closed: string[];
  department: string;
  /** SLA in hours, used for due dates and helpdesk reports. */
  slaHours: number;
}

export const caseKinds: Record<CaseKind, KindConfig> = {
  "investment-inquiry": { label: "Investment inquiry", prefix: "INQ", statuses: ["submitted", "under-review", "responded", "closed"], closed: ["responded", "closed"], department: "Investment", slaHours: 72 },
  "investment-application": {
    label: "Investment application",
    prefix: "APP",
    statuses: ["draft", "submitted", "screening", "documents-requested", "evaluation", "approved", "rejected", "allocated"],
    closed: ["approved", "rejected", "allocated"],
    department: "Investment",
    slaHours: 720,
  },
  "utility-request": { label: "Utility service request", prefix: "UT", statuses: ["submitted", "assigned", "in-progress", "resolved", "closed"], closed: ["resolved", "closed"], department: "Infrastructure", slaHours: 72 },
  "maintenance-request": { label: "Maintenance request", prefix: "MR", statuses: ["submitted", "assigned", "in-progress", "resolved", "closed"], closed: ["resolved", "closed"], department: "Infrastructure", slaHours: 48 },
  "service-request": { label: "Service request", prefix: "SR", statuses: ["submitted", "assigned", "in-progress", "resolved", "closed"], closed: ["resolved", "closed"], department: "Resident Company Services", slaHours: 120 },
  complaint: { label: "Complaint", prefix: "CMP", statuses: ["received", "investigating", "resolved", "closed"], closed: ["resolved", "closed"], department: "Customer Service", slaHours: 120 },
  ticket: { label: "Helpdesk ticket", prefix: "TKT", statuses: ["open", "assigned", "in-progress", "awaiting-customer", "resolved", "closed"], closed: ["resolved", "closed"], department: "Customer Service", slaHours: 48 },
  leave: { label: "Leave request", prefix: "LV", statuses: ["pending", "approved", "rejected", "cancelled"], closed: ["approved", "rejected", "cancelled"], department: "Human Resources", slaHours: 72 },
  "product-inquiry": { label: "Product inquiry", prefix: "PIQ", statuses: ["new", "replied", "closed"], closed: ["replied", "closed"], department: "Marketplace", slaHours: 72 },
  connection: { label: "Business connection request", prefix: "CON", statuses: ["pending", "accepted", "declined"], closed: ["accepted", "declined"], department: "Marketplace", slaHours: 120 },
  "profile-update": { label: "Profile update", prefix: "PRF", statuses: ["pending", "approved", "rejected"], closed: ["approved", "rejected"], department: "Resident Company Services", slaHours: 72 },
};

const toneMap: Record<string, Tone> = {
  draft: "neutral",
  submitted: "info",
  open: "info",
  new: "info",
  received: "info",
  pending: "warning",
  "under-review": "warning",
  screening: "warning",
  assigned: "warning",
  "in-progress": "warning",
  investigating: "warning",
  evaluation: "warning",
  "documents-requested": "danger",
  "awaiting-customer": "danger",
  responded: "success",
  replied: "success",
  approved: "success",
  accepted: "success",
  allocated: "success",
  resolved: "success",
  closed: "neutral",
  cancelled: "neutral",
  rejected: "danger",
  declined: "danger",
  published: "success",
  "in-review": "warning",
  archived: "neutral",
  active: "success",
  suspended: "danger",
};

export const statusTone = (s: string): Tone => toneMap[s] ?? "neutral";
export const statusLabel = (s: string) => s.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
export const isClosed = (c: CaseRecord) => caseKinds[c.kind].closed.includes(c.status);

export const priorityTone: Record<Priority, Tone> = { low: "neutral", normal: "info", high: "warning", urgent: "danger" };

/** Kinds handled by each back-office queue. */
export const tenantServiceKinds: CaseKind[] = ["utility-request", "maintenance-request", "service-request", "complaint", "profile-update"];
export const helpdeskKinds: CaseKind[] = ["ticket", "complaint"];
export const investmentKinds: CaseKind[] = ["investment-inquiry", "investment-application"];
export const marketplaceKinds: CaseKind[] = ["product-inquiry", "connection"];

export function slaState(c: CaseRecord, now = Date.now()): "ok" | "due-soon" | "breached" | "met" {
  if (!c.dueAt) return "ok";
  const due = new Date(c.dueAt).getTime();
  if (isClosed(c)) {
    const closedAt = new Date(c.updatedAt).getTime();
    return closedAt <= due ? "met" : "breached";
  }
  if (now > due) return "breached";
  if (due - now < 12 * 3600 * 1000) return "due-soon";
  return "ok";
}
