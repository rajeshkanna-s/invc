import { useEffect, useState } from "react";
import { useInvoice, INVOICES_KEY } from "@/context/InvoiceContext";
import type { Invoice } from "@/types/invoice";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import { formatCurrency } from "@/utils/currencyFormatter";
import { computeTotals } from "@/utils/calculations";
import { newId } from "@/utils/idGenerator";
import { Copy, FileText, Trash2 } from "lucide-react";

export function SavedInvoicesPanel({ onLoad }: { onLoad?: () => void }) {
  const { invoice, dispatch } = useInvoice();
  const [list, setList] = useState<Invoice[]>([]);
  const [warning, setWarning] = useState<string | null>(null);

  const refresh = () => setList(lsGet<Invoice[]>(INVOICES_KEY, []));
  useEffect(() => {
    refresh();
  }, []);

  const persist = (next: Invoice[]) => {
    const r = lsSet(INVOICES_KEY, next);
    if (!r.ok) setWarning("Storage limit reached — consider removing a large logo or old invoice.");
    else setWarning(null);
    setList(next);
  };

  const save = () => {
    const now = new Date().toISOString();
    const stored = { ...invoice, updatedAt: now };
    const existing = list.findIndex((i) => i.id === invoice.id);
    const next = [...list];
    if (existing >= 0) next[existing] = stored;
    else next.unshift(stored);
    persist(next);
  };

  const load = (inv: Invoice) => {
    dispatch({ type: "REPLACE", invoice: inv });
    onLoad?.();
  };

  const duplicate = (inv: Invoice) => {
    const copy: Invoice = {
      ...inv,
      id: newId(),
      meta: { ...inv.meta, invoiceNumber: `${inv.meta.invoiceNumber}-COPY` },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persist([copy, ...list]);
  };

  const remove = (id: string) => {
    persist(list.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={save}
        className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Save current invoice
      </button>
      {warning && <div className="rounded border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">{warning}</div>}
      <div className="max-h-72 overflow-y-auto rounded-md border border-border">
        {list.length === 0 && (
          <div className="p-3 text-xs text-muted-foreground">No saved invoices yet.</div>
        )}
        {list.map((inv) => {
          const totals = computeTotals(inv.items, inv.shipping ?? 0);
          return (
            <div key={inv.id} className="flex items-center gap-2 border-b border-border p-2 last:border-b-0">
              <button
                type="button"
                onClick={() => load(inv)}
                className="flex-1 text-left"
                title="Load into editor"
              >
                <div className="text-xs font-semibold">{inv.meta.invoiceNumber}</div>
                <div className="text-[11px] text-muted-foreground">
                  {inv.client.name || "—"} · {formatCurrency(totals.grandTotal, inv.meta.currency)} ·{" "}
                  <span className="capitalize">{inv.meta.status}</span>
                </div>
                <div className="text-[10px] text-muted-foreground">
                  Updated {new Date(inv.updatedAt).toLocaleString()}
                </div>
              </button>
              <button
                type="button"
                title="Load"
                onClick={() => load(inv)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <FileText className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Duplicate"
                onClick={() => duplicate(inv)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Delete"
                onClick={() => remove(inv.id)}
                className="rounded p-1 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
