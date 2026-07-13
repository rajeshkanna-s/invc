import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { Invoice, LineItem } from "@/types/invoice";
import { createDefaultInvoice } from "@/data/defaultInvoice";
import { newId, newInvoiceNumber } from "@/utils/idGenerator";
import { lsGet } from "@/hooks/useLocalStorage";
import { useAutosave } from "@/hooks/useAutosave";

const DRAFT_KEY = "invoice-draft";
export const INVOICES_KEY = "invoices";

type Action =
  | { type: "REPLACE"; invoice: Invoice }
  | { type: "PATCH"; patch: Partial<Invoice> }
  | { type: "PATCH_BUSINESS"; patch: Partial<Invoice["business"]> }
  | { type: "PATCH_CLIENT"; patch: Partial<Invoice["client"]> }
  | { type: "PATCH_META"; patch: Partial<Invoice["meta"]> }
  | { type: "PATCH_DESIGN"; patch: Partial<Invoice["design"]> }
  | { type: "ADD_ITEM" }
  | { type: "UPDATE_ITEM"; id: string; patch: Partial<LineItem> }
  | { type: "REMOVE_ITEM"; id: string }
  | { type: "DUPLICATE_ITEM"; id: string }
  | { type: "MOVE_ITEM"; id: string; dir: -1 | 1 }
  | { type: "RESET" };

function touch(inv: Invoice): Invoice {
  return { ...inv, updatedAt: new Date().toISOString() };
}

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
    case "PATCH_DESIGN":
      return touch({ ...state, design: { ...state.design, ...action.patch } });
    case "ADD_ITEM":
      return touch({
        ...state,
        items: [
          ...state.items,
          {
            id: newId(),
            description: "",
            quantity: 1,
            unitPrice: 0,
            taxPercent: 0,
            discountPercent: 0,
          },
        ],
      });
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
      const idx = state.items.findIndex((i) => i.id === action.id);
      const target = idx + action.dir;
      if (idx < 0 || target < 0 || target >= state.items.length) return state;
      const items = [...state.items];
      const [it] = items.splice(idx, 1);
      items.splice(target, 0, it);
      return touch({ ...state, items });
    }
    case "RESET": {
      const fresh = createDefaultInvoice();
      fresh.meta.invoiceNumber = newInvoiceNumber();
      return fresh;
    }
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
    if (typeof window === "undefined") return createDefaultInvoice();
    return lsGet<Invoice>(DRAFT_KEY, createDefaultInvoice());
  });

  useAutosave(DRAFT_KEY, invoice, 600);

  // Load selected font whenever it changes
  useEffect(() => {
    import("@/utils/fonts").then((m) => m.loadGoogleFont(invoice.design.fontFamily));
  }, [invoice.design.fontFamily]);

  const value = useMemo(() => ({ invoice, dispatch }), [invoice]);
  return <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>;
}

export function useInvoice() {
  const ctx = useContext(InvoiceContext);
  if (!ctx) throw new Error("useInvoice must be used within InvoiceProvider");
  return ctx;
}
