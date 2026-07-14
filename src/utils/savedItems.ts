import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import { newId } from "@/utils/idGenerator";
import { SAVED_ITEMS_EVENT, SAVED_ITEMS_KEY } from "@/utils/savedProfileKeys";
import type { LineItem } from "@/types/invoice";

export interface SavedItem {
  id: string;
  description: string;
  unitPrice: number;
  tax1Percent: number;
  tax2Percent: number;
  taxEnabled: boolean;
  hsn?: string;
  notes?: string;
}

export const loadSavedItems = (): SavedItem[] => lsGet<SavedItem[]>(SAVED_ITEMS_KEY, []);

const emitChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SAVED_ITEMS_EVENT));
  }
};

export const persistSavedItems = (items: SavedItem[]) => {
  lsSet(SAVED_ITEMS_KEY, items);
  emitChange();
};

export const addSavedItemFromLine = (item: LineItem): SavedItem => {
  const saved: SavedItem = {
    id: newId(),
    description: item.description || "Untitled item",
    unitPrice: item.unitPrice,
    tax1Percent: item.tax1Percent,
    tax2Percent: item.tax2Percent,
    taxEnabled: item.taxEnabled,
    hsn: item.hsn,
    notes: item.notes,
  };
  const list = loadSavedItems();
  // Avoid exact duplicates by description + price
  const dupIdx = list.findIndex(
    (s) => s.description.trim().toLowerCase() === saved.description.trim().toLowerCase() && s.unitPrice === saved.unitPrice
  );
  const next = dupIdx >= 0 ? list.map((s, i) => (i === dupIdx ? { ...saved, id: s.id } : s)) : [saved, ...list];
  persistSavedItems(next);
  return saved;
};

export const removeSavedItem = (id: string) => {
  persistSavedItems(loadSavedItems().filter((s) => s.id !== id));
};

export const savedItemToLinePatch = (s: SavedItem): Partial<LineItem> => ({
  description: s.description,
  unitPrice: s.unitPrice,
  tax1Percent: s.tax1Percent,
  tax2Percent: s.tax2Percent,
  taxEnabled: s.taxEnabled,
  hsn: s.hsn,
  notes: s.notes,
  quantity: 1,
});
