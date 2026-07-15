import { useState } from "react";
import { Check, RefreshCw, Save } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { Card, Field, NumberField, Select } from "./inputs";
import { CURRENCIES } from "@/utils/currencyFormatter";
import { DATE_FORMAT_OPTIONS } from "@/utils/dateFormat";
import type { DateFormat } from "@/types/invoice";
import { FONTS } from "@/utils/fonts";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import { SAVED_COUNTER_KEY, SAVED_META_KEY } from "@/utils/savedProfileKeys";
import { newInvoiceNumber, newSequentialInvoiceNumber } from "@/utils/idGenerator";


const FONT_LIST = ["Arial", "Helvetica", "Times New Roman", "Georgia", "Courier New", ...FONTS.map((f) => f.family)];

export function InvoiceDetailsSection() {
  const { invoice, dispatch } = useInvoice();
  const m = invoice.meta;
  const patch = (p: Partial<typeof m>) => dispatch({ type: "PATCH_META", patch: p });
  const [saved, setSaved] = useState(false);

  const onSaveDefaults = () => {
    // Save preference fields only (skip invoice number, dates, status)
    const {
      currency, dateFormat, primaryColor, fontFamily, templateStyle,
      backgroundColor, labelColor, fontColor, showDueDate, taxColumns,
      tax1Label, tax2Label, invoiceNumberPrefix, invoiceNumberSuffix,
      showFooter, footerText, discountPercent,
    } = m;
    lsSet(SAVED_META_KEY, {
      currency, dateFormat, primaryColor, fontFamily, templateStyle,
      backgroundColor, labelColor, fontColor, showDueDate, taxColumns,
      tax1Label, tax2Label, invoiceNumberPrefix, invoiceNumberSuffix,
      showFooter, footerText, discountPercent,
    });
    // Persist the next counter in case user edits it manually
    if (m.invoiceNumberCounter != null) {
      lsSet(SAVED_COUNTER_KEY, m.invoiceNumberCounter);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <Card
      title="Invoice Details"
      right={
        <button
          type="button"
          onClick={onSaveDefaults}
          title="Save these settings as default for new invoices"
          className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saved ? "Saved" : "Save as default"}
        </button>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Invoice Number</span>
          <div className="flex flex-wrap gap-1.5">
            <input
              value={m.invoiceNumberPrefix ?? "INV"}
              onChange={(e) => patch({ invoiceNumberPrefix: e.target.value })}
              placeholder="INV"
              title="Prefix"
              className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-mono text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              value={m.invoiceNumber}
              onChange={(e) => patch({ invoiceNumber: e.target.value })}
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              value={m.invoiceNumberSuffix ?? ""}
              onChange={(e) => patch({ invoiceNumberSuffix: e.target.value })}
              placeholder="Suffix"
              title="Suffix"
              className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-mono text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={() => patch({ invoiceNumber: newInvoiceNumber(m.invoiceNumberPrefix ?? "INV") })}
              title="Generate random unique number"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Next Number</span>
          <div className="flex gap-1.5">
            <input
              type="number"
              min={1}
              value={m.invoiceNumberCounter ?? 1}
              onChange={(e) => patch({ invoiceNumberCounter: Math.max(1, Math.floor(parseFloat(e.target.value) || 1)) })}
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={() => {
                const savedCounter = lsGet<number | null>(SAVED_COUNTER_KEY, null);
                const counter = savedCounter ?? (m.invoiceNumberCounter || 1);
                const { number, next } = newSequentialInvoiceNumber(
                  m.invoiceNumberPrefix ?? "INV",
                  m.invoiceNumberSuffix ?? "",
                  counter
                );
                lsSet(SAVED_COUNTER_KEY, next);
                patch({ invoiceNumber: number, invoiceNumberCounter: next });
              }}
              title="Use next sequential number"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
            >
              Next
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Counter is saved to your browser for the next invoice.
          </p>
        </div>
        <Field label="Issue Date" type="date" value={m.issueDate} onChange={(v) => patch({ issueDate: v })} />
        {(m.showDueDate ?? true) ? (
          <DueDateField
            issueDate={m.issueDate}
            dueDate={m.dueDate}
            onChange={(v) => patch({ dueDate: v })}
          />
        ) : (
          <div />
        )}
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
        <Select label="Tax Columns" value={m.taxColumns ?? "both"} onChange={(v) => patch({ taxColumns: v as "both" | "tax1" | "tax2" | "none" })}>
          <option value="both">Both taxes</option>
          <option value="tax1">Tax 1 only</option>
          <option value="tax2">Tax 2 only</option>
          <option value="none">No Tax</option>
        </Select>
      </div>

      {(m.taxColumns ?? "both") !== "none" && (
        <div className="mt-4 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          {(m.taxColumns ?? "both") !== "tax2" && (
            <Field
              label="Tax 1 Label"
              value={m.tax1Label ?? "SGST"}
              onChange={(v) => patch({ tax1Label: v })}
            />
          )}
          {(m.taxColumns ?? "both") !== "tax1" && (
            <Field
              label="Tax 2 Label"
              value={m.tax2Label ?? "CGST"}
              onChange={(v) => patch({ tax2Label: v })}
            />
          )}
        </div>
      )}

      <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
        <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Display Options</span>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={m.showDueDate ?? true}
            onChange={(e) => patch({ showDueDate: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Show Due Date on invoice
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={m.showFooter ?? true}
            onChange={(e) => patch({ showFooter: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Show footer (thank you / page number)
        </label>
        {(m.showFooter ?? true) && (
          <Field
            label="Footer text"
            value={m.footerText ?? ""}
            onChange={(v) => patch({ footerText: v })}
          />
        )}
      </div>
    </Card>
  );
}



type DuePreset =
  | "custom"
  | "receipt"
  | "net15"
  | "net30"
  | "net45"
  | "net60"
  | "net90"
  | "eom"
  | "eonm";

const DUE_PRESETS: { value: DuePreset; label: string }[] = [
  { value: "custom", label: "Custom" },
  { value: "receipt", label: "Due on Receipt" },
  { value: "net15", label: "Net 15" },
  { value: "net30", label: "Net 30" },
  { value: "net45", label: "Net 45" },
  { value: "net60", label: "Net 60" },
  { value: "net90", label: "Net 90" },
  { value: "eom", label: "Due end of the month" },
  { value: "eonm", label: "Due end of next month" },
];

function toISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function computeDue(issueDate: string, preset: DuePreset): string {
  if (!issueDate || preset === "custom") return issueDate;
  const [y, mo, d] = issueDate.split("-").map(Number);
  const base = new Date(y, (mo || 1) - 1, d || 1);
  if (preset === "receipt") return toISO(base);
  const nets: Partial<Record<DuePreset, number>> = { net15: 15, net30: 30, net45: 45, net60: 60, net90: 90 };
  if (nets[preset] != null) {
    const dt = new Date(base);
    dt.setDate(dt.getDate() + (nets[preset] as number));
    return toISO(dt);
  }
  if (preset === "eom") return toISO(new Date(base.getFullYear(), base.getMonth() + 1, 0));
  if (preset === "eonm") return toISO(new Date(base.getFullYear(), base.getMonth() + 2, 0));
  return issueDate;
}

function daysFromNow(iso: string): { days: number; text: string; tone: "neutral" | "warn" | "danger" } {
  if (!iso) return { days: 0, text: "", tone: "neutral" };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, (m || 1) - 1, d || 1);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { days: diff, text: `Overdue by ${Math.abs(diff)} day${Math.abs(diff) === 1 ? "" : "s"}`, tone: "danger" };
  if (diff === 0) return { days: diff, text: "Due today", tone: "warn" };
  if (diff <= 7) return { days: diff, text: `Due in ${diff} day${diff === 1 ? "" : "s"}`, tone: "warn" };
  return { days: diff, text: `Due in ${diff} days`, tone: "neutral" };
}

function DueDateField({
  issueDate,
  dueDate,
  onChange,
}: {
  issueDate: string;
  dueDate: string;
  onChange: (v: string) => void;
}) {
  const { days, text, tone } = daysFromNow(dueDate);
  const toneClass = tone === "danger" ? "text-rose-600" : tone === "warn" ? "text-amber-600" : "text-slate-500";
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-slate-600">Due Date</span>
      <div className="flex gap-2">
        <select
          value="custom"
          onChange={(e) => {
            const p = e.target.value as DuePreset;
            if (p === "custom") return;
            onChange(computeDue(issueDate, p));
          }}
          className="w-1/2 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          {DUE_PRESETS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => onChange(e.target.value)}
          className="w-1/2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>
      {text && <p className={`mt-1 text-[11px] ${toneClass}`}>{text}</p>}
    </div>
  );
}
