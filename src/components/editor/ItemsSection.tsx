import { useState } from "react";
import { BookmarkPlus, Copy, Package, Plus, Trash2, Zap } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { Card } from "./inputs";
import { computeLine } from "@/utils/calculations";
import { formatCurrency, currencyByCode } from "@/utils/currencyFormatter";
import { SavedItemsPicker } from "./SavedItemsPicker";
import { addSavedItemFromLine } from "@/utils/savedItems";
import type { LineItem } from "@/types/invoice";

const GST_PRESETS: { label: string; t1: number; t2: number; enabled: boolean }[] = [
  { label: "No Tax", t1: 0, t2: 0, enabled: false },
  { label: "GST 5%", t1: 5, t2: 0, enabled: true },
  { label: "GST 12%", t1: 12, t2: 0, enabled: true },
  { label: "GST 18%", t1: 18, t2: 0, enabled: true },
  { label: "GST 28%", t1: 28, t2: 0, enabled: true },
  { label: "CGST+SGST 9+9", t1: 9, t2: 9, enabled: true },
];

export function ItemsSection() {
  const { invoice, dispatch } = useInvoice();
  const sym = currencyByCode(invoice.meta.currency).symbol;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);

  const addFromSaved = (patches: Partial<LineItem>[]) => {
    patches.forEach((p) => dispatch({ type: "ADD_ITEM", item: p }));
  };

  const saveToLibrary = (it: LineItem) => {
    addSavedItemFromLine(it);
    setJustSavedId(it.id);
    setTimeout(() => setJustSavedId((cur) => (cur === it.id ? null : cur)), 1500);
  };

  return (
    <Card title="Items / Services">
      <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50/60 p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-800">
            <Zap className="h-4 w-4" /> Apply GST to all items
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
            <span className="relative inline-block h-5 w-9">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={invoice.taxInclusive}
                onChange={(e) => dispatch({ type: "PATCH", patch: { taxInclusive: e.target.checked } })}
              />
              <span className="absolute inset-0 rounded-full bg-slate-300 transition peer-checked:bg-indigo-600" />
              <span className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
            </span>
            Tax Inclusive
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {GST_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => dispatch({ type: "APPLY_TAX_ALL", tax1: p.t1, tax2: p.t2, enabled: p.enabled })}
              className="rounded-lg border border-amber-200 bg-white px-3 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {invoice.items.map((it, idx) => {
          const total = computeLine(it, invoice.taxInclusive).gross;
          const more = openMoreMap[it.id] ?? false;
          return (
            <div key={it.id} className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Item {idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title={justSavedId === it.id ? "Saved to library" : "Save to library"}
                    onClick={() => saveToLibrary(it)}
                    className={`rounded-md p-1.5 ${justSavedId === it.id ? "text-emerald-600 bg-emerald-50" : "text-slate-500 hover:bg-slate-200"}`}
                  >
                    <BookmarkPlus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Duplicate"
                    onClick={() => dispatch({ type: "DUPLICATE_ITEM", id: it.id })}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => dispatch({ type: "REMOVE_ITEM", id: it.id })}
                    className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">Description</span>
                    <MoreToggle id={it.id} open={more} />
                  </div>
                  <input
                    value={it.description}
                    maxLength={120}
                    placeholder="e.g. Website Development"
                    onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { description: e.target.value } })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-[110px_1fr]">
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-slate-600">Qty</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={it.quantity}
                      onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { quantity: parseFloat(e.target.value) || 0 } })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-slate-600">Unit Price {sym}</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={it.unitPrice}
                      onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { unitPrice: parseFloat(e.target.value) || 0 } })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>
              </div>

              {more && (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-600">HSN / SAC</span>
                    <input
                      value={it.hsn ?? ""}
                      onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { hsn: e.target.value } })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-600">Item Notes</span>
                    <input
                      value={it.notes ?? ""}
                      onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { notes: e.target.value } })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </label>
                </div>
              )}

              <div className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-3">
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Tax 1 (%)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={it.tax1Percent}
                    onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { tax1Percent: parseFloat(e.target.value) || 0 } })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Tax 2 (%)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={it.tax2Percent}
                    onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { tax2Percent: parseFloat(e.target.value) || 0 } })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <label className="inline-flex items-end gap-2 pb-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={it.taxEnabled}
                    onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { taxEnabled: e.target.checked } })}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Tax
                </label>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="text-xs font-medium text-slate-500">Item Total</span>
                <span className="text-lg font-semibold text-indigo-700">{formatCurrency(total, invoice.meta.currency)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
        <button
          type="button"
          onClick={() => dispatch({ type: "ADD_ITEM" })}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
        >
          <Package className="h-4 w-4" /> Add from Saved
        </button>
      </div>

      <SavedItemsPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onAdd={addFromSaved}
        currencySymbol={sym}
      />
    </Card>
  );
}

// Simple in-module map for "+More" toggle (survives re-renders via module state)
const openMoreMap: Record<string, boolean> = {};

function MoreToggle({ id, open }: { id: string; open: boolean }) {
  const [, force] = useState(0);
  return (
    <button
      type="button"
      onClick={() => {
        openMoreMap[id] = !open;
        force((v) => v + 1);
      }}
      className="text-xs font-medium text-indigo-600 hover:underline"
    >
      + More
    </button>
  );
}
