import { useState } from "react";
import { BookmarkPlus, Copy, GripVertical, Package, Plus, Settings2, Trash2, Zap } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { Card } from "./inputs";
import { computeLine } from "@/utils/calculations";
import { formatCurrency, currencyByCode } from "@/utils/currencyFormatter";
import { SavedItemsPicker } from "./SavedItemsPicker";
import { AdvancedColumnsDialog } from "./AdvancedColumnsDialog";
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
  const [advOpen, setAdvOpen] = useState(false);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [numberDrafts, setNumberDrafts] = useState<Record<string, string>>({});

  const advanced = !!invoice.customColumns?.length;
  const customCols = invoice.customColumns ?? [];

  const getNumberValue = (key: string, value: number | undefined) => numberDrafts[key] ?? String(value ?? 0);

  const editNumber = (key: string, raw: string, onValidNumber: (value: number) => void) => {
    setNumberDrafts((prev) => ({ ...prev, [key]: raw }));
    if (raw.trim() === "" || raw === "-" || raw === "." || raw === "-.") {
      onValidNumber(0);
      return;
    }
    const next = Number(raw);
    if (Number.isFinite(next)) onValidNumber(next);
  };

  const focusNumber = (key: string, value: number | undefined) => {
    if (numberDrafts[key] === undefined && (value ?? 0) === 0) {
      setNumberDrafts((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const finishNumber = (key: string) => {
    setNumberDrafts((prev) => {
      const { [key]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const addFromSaved = (patches: Partial<LineItem>[]) => {
    patches.forEach((p) => dispatch({ type: "ADD_ITEM", item: p }));
  };

  const saveToLibrary = (it: LineItem) => {
    addSavedItemFromLine(it);
    setJustSavedId(it.id);
    setTimeout(() => setJustSavedId((cur) => (cur === it.id ? null : cur)), 1500);
  };

  return (
    <Card
      title="Items / Services"
      right={
        <button
          type="button"
          onClick={() => setAdvOpen(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            advanced
              ? "border-indigo-300 bg-indigo-600 text-white hover:bg-indigo-700"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Settings2 className="h-3.5 w-3.5" />
          Adv{advanced ? ` · ${customCols.length}` : ""}
        </button>
      }
    >
      {!advanced && (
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
      )}

      {advanced && (
        <div className="mb-4 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-indigo-800">
          Advanced mode: {customCols.length} custom column{customCols.length === 1 ? "" : "s"} —{" "}
          {customCols.map((c) => c.name).join(", ")}. Amount = product of columns marked &ldquo;× Amount&rdquo;.
        </div>
      )}

      <div className="space-y-3">
        {invoice.items.map((it, idx) => {
          const total = computeLine(it, invoice.taxInclusive, invoice.customColumns).gross;

          const isDragging = dragIdx === idx;
          const isOver = overIdx === idx && dragIdx !== null && dragIdx !== idx;
          return (
            <div
              key={it.id}
              onDragOver={(e) => {
                if (dragIdx === null) return;
                e.preventDefault();
                if (overIdx !== idx) setOverIdx(idx);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIdx !== null && dragIdx !== idx) {
                  dispatch({ type: "MOVE_ITEM", from: dragIdx, to: idx });
                }
                setDragIdx(null);
                setOverIdx(null);
              }}
              onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
              className={`relative rounded-xl border bg-slate-50/60 p-4 transition ${isDragging ? "opacity-40 border-indigo-400" : isOver ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    title="Drag to reorder"
                    draggable
                    onDragStart={(e) => {
                      setDragIdx(idx);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", String(idx));
                    }}
                    className="cursor-grab touch-none rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 active:cursor-grabbing"
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Item {idx + 1}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {!advanced && (
                    <button
                      type="button"
                      title={justSavedId === it.id ? "Saved to library" : "Save to library"}
                      onClick={() => saveToLibrary(it)}
                      className={`rounded-md p-1.5 ${justSavedId === it.id ? "text-emerald-600 bg-emerald-50" : "text-slate-500 hover:bg-slate-200"}`}
                    >
                      <BookmarkPlus className="h-4 w-4" />
                    </button>
                  )}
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
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Description</span>
                  <input
                    value={it.description}
                    maxLength={120}
                    placeholder="e.g. Website Development"
                    onChange={(e) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { description: e.target.value } })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {advanced ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {customCols.map((col) => {
                      const raw = it.customValues?.[col.id];
                      const numberKey = `${it.id}:custom:${col.id}`;
                      return (
                        <div key={col.id}>
                          <span className="mb-1.5 block text-xs font-medium text-slate-600">
                            {col.name}
                            {col.type === "number" && col.includeInAmount && (
                              <span className="ml-1 rounded bg-indigo-100 px-1 text-[10px] font-semibold text-indigo-700">× AMOUNT</span>
                            )}
                          </span>
                          <input
                            type={col.type === "number" ? "number" : "text"}
                            step={col.type === "number" ? "0.01" : undefined}
                            value={col.type === "number" ? getNumberValue(numberKey, typeof raw === "number" ? raw : Number(raw) || 0) : raw === undefined ? "" : String(raw)}
                            onFocus={() => {
                              if (col.type === "number") focusNumber(numberKey, typeof raw === "number" ? raw : Number(raw) || 0);
                            }}
                            onBlur={() => {
                              if (col.type === "number") finishNumber(numberKey);
                            }}
                            onChange={(e) => {
                              if (col.type === "number") {
                                editNumber(numberKey, e.target.value, (v) => {
                                  dispatch({
                                    type: "UPDATE_ITEM",
                                    id: it.id,
                                    patch: { customValues: { ...(it.customValues ?? {}), [col.id]: v } },
                                  });
                                });
                                return;
                              }
                              dispatch({
                                type: "UPDATE_ITEM",
                                id: it.id,
                                patch: { customValues: { ...(it.customValues ?? {}), [col.id]: e.target.value } },
                              });
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-[110px_1fr]">
                    <div>
                      <span className="mb-1.5 block text-xs font-medium text-slate-600">Qty</span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={getNumberValue(`${it.id}:quantity`, it.quantity)}
                        onFocus={() => focusNumber(`${it.id}:quantity`, it.quantity)}
                        onBlur={() => finishNumber(`${it.id}:quantity`)}
                        onChange={(e) => editNumber(`${it.id}:quantity`, e.target.value, (quantity) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { quantity } }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                    <div>
                      <span className="mb-1.5 block text-xs font-medium text-slate-600">Unit Price {sym}</span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={getNumberValue(`${it.id}:unitPrice`, it.unitPrice)}
                        onFocus={() => focusNumber(`${it.id}:unitPrice`, it.unitPrice)}
                        onBlur={() => finishNumber(`${it.id}:unitPrice`)}
                        onChange={(e) => editNumber(`${it.id}:unitPrice`, e.target.value, (unitPrice) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { unitPrice } }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>
                )}
              </div>

              {!advanced && (
                <div className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-3">
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-slate-600">{invoice.meta.tax1Label ?? "Tax 1"} (%)</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={getNumberValue(`${it.id}:tax1Percent`, it.tax1Percent)}
                      onFocus={() => focusNumber(`${it.id}:tax1Percent`, it.tax1Percent)}
                      onBlur={() => finishNumber(`${it.id}:tax1Percent`)}
                      onChange={(e) => editNumber(`${it.id}:tax1Percent`, e.target.value, (tax1Percent) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { tax1Percent } }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-slate-600">{invoice.meta.tax2Label ?? "Tax 2"} (%)</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={getNumberValue(`${it.id}:tax2Percent`, it.tax2Percent)}
                      onFocus={() => focusNumber(`${it.id}:tax2Percent`, it.tax2Percent)}
                      onBlur={() => finishNumber(`${it.id}:tax2Percent`)}
                      onChange={(e) => editNumber(`${it.id}:tax2Percent`, e.target.value, (tax2Percent) => dispatch({ type: "UPDATE_ITEM", id: it.id, patch: { tax2Percent } }))}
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
              )}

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
        {!advanced && (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
          >
            <Package className="h-4 w-4" /> Add from Saved
          </button>
        )}
      </div>

      <SavedItemsPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onAdd={addFromSaved}
        currencySymbol={sym}
      />
      <AdvancedColumnsDialog open={advOpen} onClose={() => setAdvOpen(false)} />
    </Card>
  );
}
