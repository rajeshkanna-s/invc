import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import { newId } from "@/utils/idGenerator";
import type { CustomColumn } from "@/types/invoice";

export const COLUMN_TEMPLATES_KEY = "saved-column-templates-v1";
export const COLUMN_TEMPLATES_EVENT = "saved-column-templates-changed";

export interface ColumnTemplate {
  id: string;
  name: string;
  columns: CustomColumn[];
}

export const loadColumnTemplates = (): ColumnTemplate[] =>
  lsGet<ColumnTemplate[]>(COLUMN_TEMPLATES_KEY, []);

const emitChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(COLUMN_TEMPLATES_EVENT));
  }
};

export const persistColumnTemplates = (list: ColumnTemplate[]) => {
  lsSet(COLUMN_TEMPLATES_KEY, list);
  emitChange();
};

export const saveColumnTemplate = (name: string, columns: CustomColumn[]): ColumnTemplate => {
  const list = loadColumnTemplates();
  const tpl: ColumnTemplate = { id: newId(), name: name.trim() || "Untitled template", columns };
  const dup = list.findIndex((t) => t.name.trim().toLowerCase() === tpl.name.trim().toLowerCase());
  const next = dup >= 0 ? list.map((t, i) => (i === dup ? { ...tpl, id: t.id } : t)) : [tpl, ...list];
  persistColumnTemplates(next);
  return tpl;
};

export const removeColumnTemplate = (id: string) => {
  persistColumnTemplates(loadColumnTemplates().filter((t) => t.id !== id));
};
