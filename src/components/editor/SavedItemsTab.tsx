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

export function SavedItemsTab() {
  const items = useSavedItems();

  const updateDescription = (id: string, description: string) => {
    persistSavedItems(items.map((i) => (i.id === id ? { ...i, description } : i)));
  };
  const updatePrice = (id: string, unitPrice: number) => {
    persistSavedItems(items.map((i) => (i.id === id ? { ...i, unitPrice } : i)));
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-base font-semibold text-slate-900">Saved Items Library</h3>
        <p className="text-xs text-slate-500">
          Save frequently used items so you can add them to any invoice in one click. Stored locally in your browser.
        </p>
      </div>
      <div className="p-5">
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            <Package className="mx-auto mb-2 h-6 w-6 text-slate-400" />
            No saved items yet. In the Editor, use the “Save” icon on any item to add it here.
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
