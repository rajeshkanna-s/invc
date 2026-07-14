import { useMemo, useState } from "react";
import { Package, Plus, Search, X } from "lucide-react";
import { useSavedItems } from "./SavedItemsTab";
import { savedItemToLinePatch, removeSavedItem, type SavedItem } from "@/utils/savedItems";

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (patches: Partial<import("@/types/invoice").LineItem>[]) => void;
  currencySymbol: string;
}

export function SavedItemsPicker({ open, onClose, onAdd, currencySymbol }: Props) {
  const items = useSavedItems();
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((i) => i.description.toLowerCase().includes(s) || (i.hsn ?? "").toLowerCase().includes(s));
  }, [items, q]);

  if (!open) return null;

  const toggle = (id: string) => setSelected((prev) => ({ ...prev, [id]: !prev[id] }));

  const addSelected = () => {
    const picks: SavedItem[] = items.filter((i) => selected[i.id]);
    if (!picks.length) return;
    onAdd(picks.map(savedItemToLinePatch));
    setSelected({});
    onClose();
  };

  const addOne = (s: SavedItem) => {
    onAdd([savedItemToLinePatch(s)]);
    onClose();
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-slate-900">Add from Saved Items</h3>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search items…"
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {items.length === 0
                ? "No saved items yet. Use the save icon on any invoice item to store it here."
                : "No items match your search."}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={!!selected[s.id]}
                    onChange={() => toggle(s.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => addOne(s)}
                    className="min-w-0 flex-1 text-left"
                    title="Add this item"
                  >
                    <div className="truncate text-sm font-medium text-slate-900">{s.description}</div>
                    <div className="truncate text-[11px] text-slate-500">
                      {currencySymbol}
                      {s.unitPrice.toFixed(2)} × {s.quantity}
                      {s.taxEnabled ? ` · Tax ${s.tax1Percent}%${s.tax2Percent ? ` + ${s.tax2Percent}%` : ""}` : " · No tax"}
                      {s.hsn ? ` · HSN ${s.hsn}` : ""}
                    </div>
                  </button>
                  <button
                    onClick={() => removeSavedItem(s.id)}
                    title="Remove from library"
                    className="rounded p-1 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <span className="text-xs text-slate-500">
            {selectedCount > 0 ? `${selectedCount} selected` : "Tap an item to add, or select multiple"}
          </span>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100">
              Cancel
            </button>
            <button
              onClick={addSelected}
              disabled={selectedCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Add {selectedCount || ""}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
