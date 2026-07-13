import { useInvoice } from "@/context/InvoiceContext";
import { Card, Field, NumberField } from "./inputs";
import { CURRENCIES } from "@/utils/currencyFormatter";
import { DATE_FORMAT_OPTIONS } from "@/utils/dateFormat";
import type { DateFormat, InvoiceStatus } from "@/types/invoice";
import { FONTS } from "@/utils/fonts";

const STATUSES: InvoiceStatus[] = ["draft", "sent", "paid", "overdue"];
const FONT_LIST = ["Arial", "Helvetica", "Times New Roman", "Georgia", "Courier New", ...FONTS.map((f) => f.family)];

export function InvoiceDetailsSection() {
  const { invoice, dispatch } = useInvoice();
  const m = invoice.meta;
  const patch = (p: Partial<typeof m>) => dispatch({ type: "PATCH_META", patch: p });

  return (
    <Card title="Invoice Details">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Invoice Number" value={m.invoiceNumber} onChange={(v) => patch({ invoiceNumber: v })} />
        <Select label="Status" value={m.status} onChange={(v) => patch({ status: v as InvoiceStatus })}>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </Select>
        <Field label="Issue Date" type="date" value={m.issueDate} onChange={(v) => patch({ issueDate: v })} />
        <Field label="Due Date (Optional)" type="date" value={m.dueDate} onChange={(v) => patch({ dueDate: v })} />
        <Select label="Date Format" value={m.dateFormat} onChange={(v) => patch({ dateFormat: v as DateFormat })}>
          {DATE_FORMAT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Select label="Currency" value={m.currency} onChange={(v) => patch({ currency: v })}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} ({c.symbol})
            </option>
          ))}
        </Select>
        <NumberField label="Discount (%)" min={0} value={m.discountPercent} onChange={(v) => patch({ discountPercent: v })} />
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Primary Colour</span>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1.5">
            <input
              type="color"
              value={m.primaryColor}
              onChange={(e) => patch({ primaryColor: e.target.value })}
              className="h-8 w-10 cursor-pointer rounded"
            />
            <input
              value={m.primaryColor}
              onChange={(e) => patch({ primaryColor: e.target.value })}
              className="flex-1 bg-transparent px-1 font-mono text-sm outline-none"
            />
          </div>
        </div>
        <Select label="Font" value={m.fontFamily} onChange={(v) => patch({ fontFamily: v })}>
          {[...new Set(FONT_LIST)].map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </Select>
      </div>
    </Card>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-600">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      >
        {children}
      </select>
    </label>
  );
}
