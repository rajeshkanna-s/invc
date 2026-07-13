import { useInvoice } from "@/context/InvoiceContext";
import type { InvoiceMeta, InvoiceStatus } from "@/types/invoice";
import { CURRENCIES } from "@/utils/currencyFormatter";
import { Field } from "./BusinessDetailsForm";

const STATUSES: InvoiceStatus[] = ["draft", "sent", "paid", "overdue"];

export function InvoiceMetaForm() {
  const { invoice, dispatch } = useInvoice();
  const m = invoice.meta;
  const patch = (p: Partial<InvoiceMeta>) => dispatch({ type: "PATCH_META", patch: p });

  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Invoice #" value={m.invoiceNumber} onChange={(v) => patch({ invoiceNumber: v })} />
      <Field label="PO number" value={m.poNumber ?? ""} onChange={(v) => patch({ poNumber: v })} />
      <Field label="Invoice date" type="date" value={m.invoiceDate} onChange={(v) => patch({ invoiceDate: v })} />
      <Field label="Due date" type="date" value={m.dueDate} onChange={(v) => patch({ dueDate: v })} />
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted-foreground">Currency</span>
        <select
          value={m.currency}
          onChange={(e) => patch({ currency: e.target.value })}
          className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm"
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} — {c.name} ({c.symbol})
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted-foreground">Status</span>
        <select
          value={m.status}
          onChange={(e) => patch({ status: e.target.value as InvoiceStatus })}
          className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm capitalize"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
