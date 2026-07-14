import { useEffect, useState } from "react";
import { BookmarkPlus, Package, Trash2 } from "lucide-react";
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

const blank = (): SavedItem => ({
  id: newId(),
  description: "",
  quantity: 1,
  unitPrice: 0,
  tax1Percent: 0,
  tax2Percent: 0,
  taxEnabled: false,
});

export function SavedItemsTab() {
  const items = useSavedItems();

  const patchItem = (id: string, patch: Partial<SavedItem>) => {
    persistSavedItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const addNew = () => {
    persistSavedItems([blank(), ...items]);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Saved Items Library</h3>
          <p className="text-xs text-slate-500">
            Reusable items with defaults for quantity, price and tax. Stored locally in your browser.
          </p>
        </div>
        <button
          onClick={addNew}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <BookmarkPlus className="h-4 w-4" /> New Item
        </button>
      </div>

      <div className="space-y-3 p-5">
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            <Package className="mx-auto mb-2 h-6 w-6 text-slate-400" />
            No saved items yet. Click <span className="font-medium text-slate-700">New Item</span> above to create one.
          </div>
        ) : (
          items.map((it, idx) => (
            <ItemCard
              key={it.id}
              item={it}
              index={idx}
              onPatch={(patch) => patchItem(it.id, patch)}
              onRemove={() => removeSavedItem(it.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}

function ItemCard({
  item,
  index,
  onPatch,
  onRemove,
}: {
  item: SavedItem;
  index: number;
  onPatch: (patch: Partial<SavedItem>) => void;
  onRemove: () => void;
}) {
  const [more, setMore] = useState(!!(item.hsn || item.notes));
  const total = (item.quantity || 0) * (item.unitPrice || 0);

  return (
    <div className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Item {index + 1}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Delete"
            onClick={onRemove}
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
            <button
              type="button"
              onClick={() => setMore((v) => !v)}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              {more ? "− Less" : "+ More"}
            </button>
          </div>
          <input
            value={item.description}
            maxLength={120}
            placeholder="e.g. Website Development"
            onChange={(e) => onPatch({ description: e.target.value })}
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
              value={item.quantity}
              onChange={(e) => onPatch({ quantity: parseFloat(e.target.value) || 0 })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Unit Price</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={item.unitPrice}
              onChange={(e) => onPatch({ unitPrice: parseFloat(e.target.value) || 0 })}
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
              value={item.hsn ?? ""}
              onChange={(e) => onPatch({ hsn: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Item Notes</span>
            <input
              value={item.notes ?? ""}
              onChange={(e) => onPatch({ notes: e.target.value })}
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
            value={item.tax1Percent}
            onChange={(e) => onPatch({ tax1Percent: parseFloat(e.target.value) || 0 })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Tax 2 (%)</span>
          <input
            type="number"
            min={0}
            step="0.01"
            value={item.tax2Percent}
            onChange={(e) => onPatch({ tax2Percent: parseFloat(e.target.value) || 0 })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <label className="inline-flex items-end gap-2 pb-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={item.taxEnabled}
            onChange={(e) => onPatch({ taxEnabled: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Tax
        </label>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
        <span className="text-xs font-medium text-slate-500">Item Total</span>
        <span className="text-lg font-semibold text-indigo-700">
          {total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>
    </div>
  );
}
