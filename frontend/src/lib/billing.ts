/**
 * Tenant billing ledger for the finance views. Derived from the invoice template until the
 * ERP / finance integration is approved — the shape matches the future /finance/invoices endpoint.
 */
import { tenants } from "@/mocks/data/content";
import { invoices } from "@/mocks/data/portal";

export interface BillingRow {
  id: string;
  ref: string;
  tenant: string;
  period: string;
  item: string;
  amount: number;
  status: string;
  due: string;
}

export const billingRows: BillingRow[] = tenants.flatMap((t, i) =>
  invoices.slice(0, 3).map((inv, j) => ({ ...inv, id: `${t.id}-${j}`, ref: `${inv.ref}-${i + 1}`, tenant: t.name, amount: Math.round(inv.amount * (0.6 + ((i * 7 + j) % 5) / 5)) })),
);

export const isOverdue = (r: BillingRow, today: string) => r.status === "unpaid" && r.due < today.slice(0, 10);
