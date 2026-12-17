import { appendRecord, delay, makeReference } from "./store";

export interface ContactPayload {
  name: string;
  email: string;
  department: string;
  message: string;
}

/** Future: POST /api/v1/contact */
export async function submitContact(payload: ContactPayload) {
  await delay();
  const record = { ...payload, reference: makeReference("MSG"), createdAt: new Date().toISOString(), status: "received" as const };
  appendRecord("contact", record);
  return record;
}
