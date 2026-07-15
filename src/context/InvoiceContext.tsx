import { createContext, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import type { CustomColumn, Invoice, LineItem } from "@/types/invoice";
import { createDefaultInvoice } from "@/data/defaultInvoice";
import { newId, newSequentialInvoiceNumber } from "@/utils/idGenerator";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import { useAutosave } from "@/hooks/useAutosave";
import { SAVED_COUNTER_KEY } from "@/utils/savedProfileKeys";


const DRAFT_KEY = "invoice-draft-v2";
export const HISTORY_KEY = "invoices-history-v2";

type Action =
  | { type: "REPLACE"; invoice: Invoice }
  | { type: "PATCH"; patch: Partial<Invoice> }
  | { type: "PATCH_BUSINESS"; patch: Partial<Invoice["business"]> }
  | { type: "PATCH_CLIENT"; patch: Partial<Invoice["client"]> }
  | { type: "PATCH_META"; patch: Partial<Invoice["meta"]> }
  | { type: "ADD_ITEM"; item?: Partial<LineItem> }
  | { type: "UPDATE_ITEM"; id: string; patch: Partial<LineItem> }
  | { type: "REMOVE_ITEM"; id: string }
  | { type: "DUPLICATE_ITEM"; id: string }
  | { type: "MOVE_ITEM"; from: number; to: number }
  | { type: "PATCH_PAYMENT"; patch: Partial<NonNullable<Invoice["payment"]>> }
  | { type: "APPLY_TAX_ALL"; tax1: number; tax2: number; enabled: boolean }
  | { type: "SET_TEMPLATE"; templateId: string; primaryColor: string }
  | { type: "SET_CUSTOM_COLUMNS"; columns: CustomColumn[] | undefined }
  | { type: "RESET" };

const touch = (inv: Invoice): Invoice => ({ ...inv, updatedAt: new Date().toISOString() });
const emptyItem = (): LineItem => ({
  id: newId(),
  description: "",
  quantity: 1,
  unitPrice: 0,
  tax1Percent: 0,
  tax2Percent: 0,
  taxEnabled: false,
});

function reducer(state: Invoice, action: Action): Invoice {
  switch (action.type) {
    case "REPLACE":
      return action.invoice;
    case "PATCH":
      return touch({ ...state, ...action.patch });
    case "PATCH_BUSINESS":
      return touch({ ...state, business: { ...state.business, ...action.patch } });
    case "PATCH_CLIENT":
      return touch({ ...state, client: { ...state.client, ...action.patch } });
    case "PATCH_META":
      return touch({ ...state, meta: { ...state.meta, ...action.patch } });
    case "ADD_ITEM":
      return touch({ ...state, items: [...state.items, { ...emptyItem(), ...action.item, id: newId() }] });
    case "UPDATE_ITEM":
      return touch({
        ...state,
        items: state.items.map((i) => (i.id === action.id ? { ...i, ...action.patch } : i)),
      });
    case "REMOVE_ITEM":
      return touch({ ...state, items: state.items.filter((i) => i.id !== action.id) });
    case "DUPLICATE_ITEM": {
      const idx = state.items.findIndex((i) => i.id === action.id);
      if (idx < 0) return state;
      const copy = { ...state.items[idx], id: newId() };
      const items = [...state.items];
      items.splice(idx + 1, 0, copy);
      return touch({ ...state, items });
    }
    case "MOVE_ITEM": {
      const { from, to } = action;
      if (from === to || from < 0 || to < 0 || from >= state.items.length || to >= state.items.length) return state;
      const items = [...state.items];
      const [moved] = items.splice(from, 1);
      items.splice(to, 0, moved);
      return touch({ ...state, items });
    }
    case "PATCH_PAYMENT":
      return touch({ ...state, payment: { ...(state.payment ?? {}), ...action.patch } });
    case "APPLY_TAX_ALL":
      return touch({
        ...state,
        items: state.items.map((i) => ({
          ...i,
          tax1Percent: action.tax1,
          tax2Percent: action.tax2,
          taxEnabled: action.enabled,
        })),
      });
    case "SET_TEMPLATE":
      return touch({
        ...state,
        templateId: action.templateId,
        meta: { ...state.meta, primaryColor: action.primaryColor },
      });
    case "SET_CUSTOM_COLUMNS":
      return touch({ ...state, customColumns: action.columns && action.columns.length ? action.columns : undefined });
    case "RESET":
      return createDefaultInvoice();
    default:
      return state;
  }
}

interface Ctx {
  invoice: Invoice;
  dispatch: React.Dispatch<Action>;
}

const InvoiceContext = createContext<Ctx | null>(null);

export function InvoiceProvider({ children }: { children: ReactNode }) {
  const [invoice, dispatch] = useReducer(reducer, undefined, () => {
    const def = createDefaultInvoice();
    if (typeof window === "undefined") return def;
    const stored = lsGet<Invoice>(DRAFT_KEY, def);
    const merged: Invoice = { ...def, ...stored, meta: { ...def.meta, ...stored.meta } };
    // Prepopulate saved business / client profile if present
    const savedBiz = lsGet<Invoice["business"] | null>("saved-business-v1", null);
    const savedClient = lsGet<Invoice["client"] | null>("saved-client-v1", null);
    const savedMeta = lsGet<Partial<Invoice["meta"]> | null>("saved-meta-v1", null);
    const savedPayment = lsGet<Invoice["payment"] | null>("saved-payment-v1", null);
    const savedNotes = lsGet<string | null>("saved-notes-v1", null);
    if (savedBiz) merged.business = { ...merged.business, ...savedBiz };
    if (savedClient) merged.client = { ...merged.client, ...savedClient };
    // Only apply saved meta defaults on a fresh draft (no user edits yet)
    const isFreshDraft = !stored || stored.meta?.invoiceNumber === def.meta.invoiceNumber;
    if (savedMeta && isFreshDraft) merged.meta = { ...merged.meta, ...savedMeta };
    if (savedPayment && isFreshDraft && !merged.payment?.method) merged.payment = { ...savedPayment };
    if (savedNotes && isFreshDraft && !merged.notes) merged.notes = savedNotes;
    return merged;
  });

  useAutosave(DRAFT_KEY, invoice, 500);

  // On every fresh client mount, assign the next sequential invoice number if
  // the draft has not been edited yet. Persist the counter so the next invoice
  // continues the sequence. The user can still edit it manually.
  const bootRef = useRef(false);
  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;
    const isFreshDraft =
      typeof window !== "undefined" &&
      !window.localStorage.getItem(DRAFT_KEY);
    if (!isFreshDraft) return;
    const prefix = invoice.meta.invoiceNumberPrefix ?? "INV";
    const suffix = invoice.meta.invoiceNumberSuffix ?? "";
    const savedCounter = lsGet<number | null>(SAVED_COUNTER_KEY, null);
    const counter = savedCounter ?? (invoice.meta.invoiceNumberCounter || 1);
    const { number, next } = newSequentialInvoiceNumber(prefix, suffix, counter);
    lsSet(SAVED_COUNTER_KEY, next);
    dispatch({ type: "PATCH_META", patch: { invoiceNumber: number, invoiceNumberCounter: next } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    import("@/utils/fonts").then((m) => m.loadGoogleFont(invoice.meta.fontFamily));
  }, [invoice.meta.fontFamily]);


  const value = useMemo(() => ({ invoice, dispatch }), [invoice]);
  return <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>;
}

export function useInvoice() {
  const ctx = useContext(InvoiceContext);
  if (!ctx) throw new Error("useInvoice must be used within InvoiceProvider");
  return ctx;
}
