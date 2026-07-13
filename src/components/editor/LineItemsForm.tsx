import { useInvoice } from "@/context/InvoiceContext";
import { formatCurrency } from "@/utils/currencyFormatter";
import { lineTotal } from "@/utils/calculations";
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from "lucide-react";

export function LineItemsForm() {
  const { invoice, dispatch } = useInvoice();

  return (
    <div className="space-y-2">
      <div className="hidden grid-cols-[1fr_60px_90px_70px_70px_90px_auto] items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground md:grid">
        <span>Description</span>
        <span>Qty</span>
        <span>Price</span>
        <span>Tax %</span>
        <span>Disc %</span>
        <span className="text-right">Total</span>
        <span />
      </div>
      {invoice.items.map((item) => {
        const total = lineTotal(item);
        return (
          <div
            key={item.id}
            className="grid grid-cols-2 items-center gap-2 rounded-md border border-border bg-card p-2 md:grid-cols-[1fr_60px_90px_70px_70px_90px_auto]"
          >
            <input
              value={item.description}
              onChange={(e) =>
                dispatch({ type: "UPDATE_ITEM", id: item.id, patch: { description: e.target.value } })
              }
              placeholder="Item description"
              className="col-span-2 rounded border border-input bg-background px-2 py-1 text-sm md:col-span-1"
            />
            <input
              type="number"
              min={0}
              step="1"
              value={item.quantity}
              onChange={(e) =>
                dispatch({
                  type: "UPDATE_ITEM",
                  id: item.id,
                  patch: { quantity: parseFloat(e.target.value) || 0 },
                })
              }
              className="rounded border border-input bg-background px-2 py-1 text-sm"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              value={item.unitPrice}
              onChange={(e) =>
                dispatch({
                  type: "UPDATE_ITEM",
                  id: item.id,
                  patch: { unitPrice: parseFloat(e.target.value) || 0 },
                })
              }
              className="rounded border border-input bg-background px-2 py-1 text-sm"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              value={item.taxPercent}
              onChange={(e) =>
                dispatch({
                  type: "UPDATE_ITEM",
                  id: item.id,
                  patch: { taxPercent: parseFloat(e.target.value) || 0 },
                })
              }
              className="rounded border border-input bg-background px-2 py-1 text-sm"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              value={item.discountPercent}
              onChange={(e) =>
                dispatch({
                  type: "UPDATE_ITEM",
                  id: item.id,
                  patch: { discountPercent: parseFloat(e.target.value) || 0 },
                })
              }
              className="rounded border border-input bg-background px-2 py-1 text-sm"
            />
            <div className="text-right text-sm font-medium tabular-nums">
              {formatCurrency(total, invoice.meta.currency)}
            </div>
            <div className="col-span-2 flex justify-end gap-1 md:col-span-1">
              <IconBtn onClick={() => dispatch({ type: "MOVE_ITEM", id: item.id, dir: -1 })} title="Move up">
                <ArrowUp className="h-3.5 w-3.5" />
              </IconBtn>
              <IconBtn onClick={() => dispatch({ type: "MOVE_ITEM", id: item.id, dir: 1 })} title="Move down">
                <ArrowDown className="h-3.5 w-3.5" />
              </IconBtn>
              <IconBtn onClick={() => dispatch({ type: "DUPLICATE_ITEM", id: item.id })} title="Duplicate">
                <Copy className="h-3.5 w-3.5" />
              </IconBtn>
              <IconBtn onClick={() => dispatch({ type: "REMOVE_ITEM", id: item.id })} title="Remove" danger>
                <Trash2 className="h-3.5 w-3.5" />
              </IconBtn>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => dispatch({ type: "ADD_ITEM" })}
        className="inline-flex items-center gap-1 rounded-md border border-dashed border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted"
      >
        <Plus className="h-3.5 w-3.5" /> Add line item
      </button>
      <div className="pt-2">
        <label className="block max-w-[200px]">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            Shipping / other
          </span>
          <input
            type="number"
            min={0}
            step="0.01"
            value={invoice.shipping ?? 0}
            onChange={(e) =>
              dispatch({ type: "PATCH", patch: { shipping: parseFloat(e.target.value) || 0 } })
            }
            className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
          />
        </label>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  title,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-flex h-7 w-7 items-center justify-center rounded border border-input bg-background hover:bg-muted ${danger ? "text-destructive hover:bg-destructive/10" : ""}`}
    >
      {children}
    </button>
  );
}
