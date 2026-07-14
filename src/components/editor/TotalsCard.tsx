import { useInvoice } from "@/context/InvoiceContext";
import { computeTotals } from "@/utils/calculations";
import { formatCurrency } from "@/utils/currencyFormatter";

export function TotalsCard() {
  const { invoice } = useInvoice();
  const t = computeTotals(invoice);
  const c = invoice.meta.currency;
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-base font-semibold" style={{ color: invoice.meta.primaryColor }}>
          Running Totals
        </h3>
      </div>
      <div className="space-y-2 p-5 text-sm">
        <Row label="Subtotal" value={formatCurrency(t.subtotal, c)} />
        <Row label="Total Tax" value={formatCurrency(t.tax, c)} />
        {invoice.meta.discountPercent > 0 && (
          <Row
            label={`Discount (${invoice.meta.discountPercent}%)`}
            value={`− ${formatCurrency(t.discount, c)}`}
            valueClass="text-emerald-600"
            labelClass="text-emerald-600"
          />
        )}
        <div className="my-2 h-px bg-slate-100" />
        <Row
          label="Grand Total"
          value={formatCurrency(t.grandTotal, c)}
          bold
          valueClass=""
          labelClass=""
          color={invoice.meta.primaryColor}
        />
        {invoice.meta.status === "paid" ? (
          <Row
            label="Balance Due Paid"
            value={formatCurrency(t.advancePaid > 0 ? t.advancePaid : t.grandTotal, c)}
            bold
            color={invoice.meta.primaryColor}
          />
        ) : (
          t.advancePaid > 0 && (
            <>
              <Row
                label={invoice.payment?.advanceLabel?.trim() || "Advance Paid"}
                value={`− ${formatCurrency(t.advancePaid, c)}`}
                labelClass="text-indigo-600"
                valueClass="text-indigo-600"
              />
              <div className="my-2 h-px bg-slate-100" />
              <Row
                label="Balance Due"
                value={formatCurrency(t.amountDue, c)}
                bold
                color={invoice.meta.primaryColor}
              />
            </>
          )
        )}
      </div>
    </section>
  );
}

function Row({
  label,
  value,
  bold,
  valueClass = "",
  labelClass = "",
  color,
}: {
  label: string;
  value: string;
  bold?: boolean;
  valueClass?: string;
  labelClass?: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={`${bold ? "text-base font-semibold" : "text-slate-600"} ${labelClass}`} style={color ? { color } : undefined}>
        {label}
      </span>
      <span className={`${bold ? "text-lg font-bold" : "font-medium text-slate-900"} ${valueClass}`} style={color ? { color } : undefined}>
        {value}
      </span>
    </div>
  );
}
