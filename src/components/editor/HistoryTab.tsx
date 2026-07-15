import { useEffect, useMemo, useState } from "react";
import { Copy, FileText, Trash2 } from "lucide-react";
import { useInvoice, HISTORY_KEY } from "@/context/InvoiceContext";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import type { Invoice, InvoiceStatus } from "@/types/invoice";
import { computeTotals } from "@/utils/calculations";
import { formatCurrency } from "@/utils/currencyFormatter";
import { newId } from "@/utils/idGenerator";

const FILTERS: { id: InvoiceStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "draft", label: "Draft" },
  { id: "sent", label: "Sent" },
  { id: "paid", label: "Paid" },
  { id: "overdue", label: "Overdue" },
];

function isInvoiceOverdue(inv: Invoice): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return inv.meta.status !== "paid" && inv.meta.status !== "draft" && inv.meta.dueDate < today;
}

export function HistoryTab({ onOpen }: { onOpen?: () => void }) {
  const { dispatch } = useInvoice();
  const [filter, setFilter] = useState<InvoiceStatus | "all">("all");
  const [list, setList] = useState<Invoice[]>([]);

  const refresh = () => setList(lsGet<Invoice[]>(HISTORY_KEY, []));
  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener("invoice-history-changed", handler);
    return () => window.removeEventListener("invoice-history-changed", handler);
  }, []);

  const persist = (next: Invoice[]) => {
    lsSet(HISTORY_KEY, next);
    setList(next);
  };

  const open = (inv: Invoice) => {
    dispatch({ type: "REPLACE", invoice: inv });
    onOpen?.();
  };

  const duplicate = (inv: Invoice) => {
    persist([{ ...inv, id: newId(), meta: { ...inv.meta, invoiceNumber: `${inv.meta.invoiceNumber}-COPY` }, updatedAt: new Date().toISOString() }, ...list]);
  };

  const remove = (id: string) => persist(list.filter((i) => i.id !== id));

  const filtered = useMemo(() => {
    if (filter === "all") return list;
    if (filter === "overdue") return list.filter((inv) => isInvoiceOverdue(inv));
    return list.filter((inv) => inv.meta.status === filter);
  }, [list, filter]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-base font-semibold text-slate-900">Invoice History</h3>
        <p className="text-xs text-slate-500">Saved invoices are stored locally in your browser.</p>
      </div>
      <div className="p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            const count = f.id === "all" ? list.length : f.id === "overdue" ? list.filter(isInvoiceOverdue).length : list.filter((i) => i.meta.status === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {f.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            {list.length === 0 ? "No saved invoices yet. Use the “Save” button in the header to add one." : "No invoices match the selected filter."}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((inv) => {
              const t = computeTotals(inv);
              return (
                <li key={inv.id} className="flex items-center justify-between gap-3 py-3">
                  <button type="button" onClick={() => open(inv)} className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <div className="truncate text-sm font-semibold text-slate-900">{inv.meta.invoiceNumber}</div>
                      {isInvoiceOverdue(inv) ? (
                        <span className="shrink-0 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">OVERDUE</span>
                      ) : (
                        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize ${
                          inv.meta.status === "draft" ? "bg-slate-100 text-slate-600" :
                          inv.meta.status === "sent" ? "bg-blue-100 text-blue-700" :
                          "bg-emerald-100 text-emerald-700"
                        }`}>
                          {inv.meta.status}
                        </span>
                      )}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {inv.client.name} · {formatCurrency(t.grandTotal, inv.meta.currency)} · {inv.meta.dueDate}
                    </div>
                    <div className="text-[11px] text-slate-400">Updated {new Date(inv.updatedAt).toLocaleString()}</div>
                  </button>
                  <div className="flex items-center gap-1">
                    <button onClick={() => open(inv)} title="Open" className="rounded p-1.5 text-slate-500 hover:bg-slate-100">
                      <FileText className="h-4 w-4" />
                    </button>
                    <button onClick={() => duplicate(inv)} title="Duplicate" className="rounded p-1.5 text-slate-500 hover:bg-slate-100">
                      <Copy className="h-4 w-4" />
                    </button>
                    <button onClick={() => remove(inv.id)} title="Delete" className="rounded p-1.5 text-rose-600 hover:bg-rose-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export function useHistoryCount() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const read = () => setN(lsGet<Invoice[]>(HISTORY_KEY, []).length);
    read();
    window.addEventListener("invoice-history-changed", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("invoice-history-changed", read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return n;
}
