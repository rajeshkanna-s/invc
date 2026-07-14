import { useEffect, useState } from "react";
import { Plus, Save, Trash2, X, FolderOpen } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { newId } from "@/utils/idGenerator";
import {
  COLUMN_TEMPLATES_EVENT,
  loadColumnTemplates,
  removeColumnTemplate,
  saveColumnTemplate,
  type ColumnTemplate,
} from "@/utils/columnTemplates";
import type { CustomColumn } from "@/types/invoice";

const MAX_COLS = 10;

const blankCol = (): CustomColumn => ({
  id: newId(),
  name: "",
  type: "text",
  includeInAmount: false,
});

export function AdvancedColumnsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { invoice, dispatch } = useInvoice();
  const [cols, setCols] = useState<CustomColumn[]>([]);
  const [templates, setTemplates] = useState<ColumnTemplate[]>([]);
  const [tplName, setTplName] = useState("");

  useEffect(() => {
    if (!open) return;
    setCols(invoice.customColumns?.length ? invoice.customColumns.map((c) => ({ ...c })) : []);
    setTemplates(loadColumnTemplates());
    setTplName("");
    const read = () => setTemplates(loadColumnTemplates());
    window.addEventListener(COLUMN_TEMPLATES_EVENT, read);
    return () => window.removeEventListener(COLUMN_TEMPLATES_EVENT, read);
  }, [open, invoice.customColumns]);

  if (!open) return null;

  const update = (id: string, patch: Partial<CustomColumn>) =>
    setCols((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const remove = (id: string) => setCols((cs) => cs.filter((c) => c.id !== id));
  const add = () => {
    if (cols.length >= MAX_COLS) return;
    setCols((cs) => [...cs, blankCol()]);
  };
  const load = (t: ColumnTemplate) => setCols(t.columns.map((c) => ({ ...c, id: newId() })));

  const apply = () => {
    const cleaned = cols
      .map((c) => ({ ...c, name: c.name.trim() }))
      .filter((c) => c.name);
    dispatch({ type: "SET_CUSTOM_COLUMNS", columns: cleaned });
    onClose();
  };

  const disable = () => {
    dispatch({ type: "SET_CUSTOM_COLUMNS", columns: undefined });
    onClose();
  };

  const saveTpl = () => {
    const cleaned = cols.map((c) => ({ ...c, name: c.name.trim() })).filter((c) => c.name);
    if (!cleaned.length || !tplName.trim()) return;
    saveColumnTemplate(tplName, cleaned);
    setTplName("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Advanced Columns</h3>
            <p className="text-xs text-slate-500">
              Define up to {MAX_COLS} custom columns. Number columns marked &ldquo;× Amount&rdquo; multiply to form the line total.
            </p>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          {templates.length > 0 && (
            <div className="mb-4 rounded-lg border border-indigo-100 bg-indigo-50/50 p-3">
              <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                <FolderOpen className="h-3.5 w-3.5" /> Saved Templates
              </div>
              <div className="flex flex-wrap gap-2">
                {templates.map((t) => (
                  <div key={t.id} className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-white pl-3 pr-1 py-1 text-xs">
                    <button className="font-medium text-indigo-700 hover:underline" onClick={() => load(t)}>
                      {t.name}
                    </button>
                    <span className="text-slate-400">({t.columns.length})</span>
                    <button
                      onClick={() => removeColumnTemplate(t.id)}
                      className="ml-1 rounded p-0.5 text-rose-500 hover:bg-rose-50"
                      title="Delete template"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            {cols.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                No custom columns yet. Click <b>Add Column</b> to begin.
              </div>
            )}
            {cols.map((c, idx) => (
              <div key={c.id} className="grid grid-cols-[24px_1fr_120px_auto_32px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-2">
                <span className="text-center text-xs font-semibold text-slate-500">{idx + 1}</span>
                <input
                  value={c.name}
                  placeholder="Column name (e.g. Size, HSN, Days)"
                  maxLength={30}
                  onChange={(e) => update(c.id, { name: e.target.value })}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
                />
                <select
                  value={c.type}
                  onChange={(e) => {
                    const type = e.target.value as "text" | "number";
                    update(c.id, { type, includeInAmount: type === "number" ? c.includeInAmount : false });
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                </select>
                <label className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs ${c.type === "number" ? "text-slate-700" : "text-slate-300"}`}>
                  <input
                    type="checkbox"
                    disabled={c.type !== "number"}
                    checked={!!c.includeInAmount}
                    onChange={(e) => update(c.id, { includeInAmount: e.target.checked })}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                  />
                  × Amount
                </label>
                <button onClick={() => remove(c.id)} className="rounded-md p-1 text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={add}
            disabled={cols.length >= MAX_COLS}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add Column ({cols.length}/{MAX_COLS})
          </button>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Save current as template</div>
            <div className="flex gap-2">
              <input
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Template name"
                className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
              />
              <button
                onClick={saveTpl}
                disabled={!tplName.trim() || !cols.some((c) => c.name.trim())}
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Save className="h-4 w-4" /> Save
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            onClick={disable}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            Disable Advanced Mode
          </button>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-md border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Cancel
            </button>
            <button onClick={apply} className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
