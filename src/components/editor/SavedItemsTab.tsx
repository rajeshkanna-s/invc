import { useEffect, useState } from "react";
import { Package, Plus, Trash2 } from "lucide-react";
import { loadSavedItems, persistSavedItems, removeSavedItem, type SavedItem } from "@/utils/savedItems";
import { SAVED_ITEMS_EVENT } from "@/utils/savedProfileKeys";
import { newId } from "@/utils/idGenerator";

export function useSavedItems() {
  const [items, setItems] = useState<SavedItem[]>([]);
  useEffect(() => {
    const read = () => setItems(loadSavedItems());
    read();
    window.addEventListener(SAVED_ITEMS_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(SAVED_ITEMS_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return items;
}

export function useSavedItemsCount() {
  return useSavedItems().length;
}

interface DraftForm {
  description: string;
  unitPrice: string;
  tax1Percent: string;
  tax2Percent: string;
  taxEnabled: boolean;
  hsn: string;
}

const emptyForm: DraftForm = {
  description: "",
  unitPrice: "",
  tax1Percent: "",
  tax2Percent: "",
  taxEnabled: false,
  hsn: "",
};

export function SavedItemsTab() {
  const items = useSavedItems();
  const [form, setForm] = useState<DraftForm>(emptyForm);
  const [showForm, setShowForm] = useState(false);

  const updateDescription = (id: string, description: string) => {
    persistSavedItems(items.map((i) => (i.id === id ? { ...i, description } : i)));
  };
  const updatePrice = (id: string, unitPrice: number) => {
    persistSavedItems(items.map((i) => (i.id === id ? { ...i, unitPrice } : i)));
  };

  const createItem = () => {
    const desc = form.description.trim();
    if (!desc) return;
    const s: SavedItem = {
      id: newId(),
      description: desc,
      unitPrice: parseFloat(form.unitPrice) || 0,
      tax1Percent: parseFloat(form.tax1Percent) || 0,
      tax2Percent: parseFloat(form.tax2Percent) || 0,
      taxEnabled: form.taxEnabled,
      hsn: form.hsn.trim() || undefined,
    };
    persistSavedItems([s, ...items]);
    setForm(emptyForm);
    setShowForm(false);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Saved Items Library</h3>
          <p className="text-xs text-slate-500">
            Save frequently used items so you can add them to any invoice in one click. Stored locally in your browser.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> {showForm ? "Close" : "New Item"}
        </button>
      </div>

      {showForm && (
        <div className="border-b border-slate-100 bg-slate-50/60 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2 block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Description</span>
              <input
                autoFocus
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Website Development"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Unit Price</span>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600">HSN / SAC (optional)</span>
              <input
                value={form.hsn}
                onChange={(e) => setForm({ ...form, hsn: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Tax 1 (%)</span>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.tax1Percent}
                onChange={(e) => setForm({ ...form, tax1Percent: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Tax 2 (%)</span>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.tax2Percent}
                onChange={(e) => setForm({ ...form, tax2Percent: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="sm:col-span-2 inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.taxEnabled}
                onChange={(e) => setForm({ ...form, taxEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Apply tax by default
            </label>
          </div>
          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              onClick={() => {
                setForm(emptyForm);
                setShowForm(false);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              onClick={createItem}
              disabled={!form.description.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Save Item
            </button>
          </div>
        </div>
      )}

      <div className="p-5">
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            <Package className="mx-auto mb-2 h-6 w-6 text-slate-400" />
            No saved items yet. Click <span className="font-medium text-slate-700">New Item</span> above to create one, or
            use the save icon on any item in the Editor.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <input
                    value={s.description}
                    onChange={(e) => updateDescription(s.id, e.target.value)}
                    className="w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-slate-900 hover:border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                  <div className="mt-0.5 flex items-center gap-3 px-2 text-[11px] text-slate-500">
                    {s.taxEnabled ? (
                      <span>
                        Tax {s.tax1Percent}% {s.tax2Percent ? `+ ${s.tax2Percent}%` : ""}
                      </span>
                    ) : (
                      <span>No tax</span>
                    )}
                    {s.hsn ? <span>HSN {s.hsn}</span> : null}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.01"
                    value={s.unitPrice}
                    onChange={(e) => updatePrice(s.id, parseFloat(e.target.value) || 0)}
                    className="w-28 rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-sm outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => removeSavedItem(s.id)}
                    title="Delete"
                    className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

