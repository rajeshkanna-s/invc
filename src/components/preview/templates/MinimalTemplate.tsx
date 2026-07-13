import { Footer } from "./ClassicTemplate";
import type { TemplateProps } from "./shared";
import { StatusBadge, formatCurrency, lineTotal, totalsFor } from "./shared";

export function MinimalTemplate({ invoice }: TemplateProps) {
  const totals = totalsFor(invoice);
  const c = invoice.meta.currency;
  const d = invoice.design;
  return (
    <div style={{ padding: "56px 64px", color: d.textColor }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderBottom: `1px solid ${d.textColor}30`, paddingBottom: 20 }}>
        <div>
          {invoice.business.logoDataUrl && (
            <img src={invoice.business.logoDataUrl} alt="" style={{ maxHeight: 40, marginBottom: 8 }} />
          )}
          <div style={{ fontSize: "1.1em", fontWeight: 500 }}>{invoice.business.name}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "2.4em", fontWeight: 300, letterSpacing: "0.1em", color: d.primaryColor }}>
            Invoice
          </div>
          <div style={{ fontSize: "0.85em", opacity: 0.7 }}>{invoice.meta.invoiceNumber}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, margin: "28px 0" }}>
        <div>
          <div style={{ fontSize: "0.7em", letterSpacing: "0.15em", opacity: 0.55 }}>BILLED TO</div>
          <div style={{ marginTop: 6 }}>{invoice.client.name}</div>
          {invoice.client.company && <div style={{ fontSize: "0.85em", opacity: 0.8 }}>{invoice.client.company}</div>}
          <div style={{ whiteSpace: "pre-line", fontSize: "0.85em", opacity: 0.7 }}>{invoice.client.address}</div>
        </div>
        <div style={{ textAlign: "right", fontSize: "0.85em", lineHeight: 1.9 }}>
          <div><span style={{ opacity: 0.55 }}>Issued</span> &nbsp; {invoice.meta.invoiceDate}</div>
          <div><span style={{ opacity: 0.55 }}>Due</span> &nbsp; {invoice.meta.dueDate}</div>
          {invoice.meta.poNumber && <div><span style={{ opacity: 0.55 }}>PO</span> &nbsp; {invoice.meta.poNumber}</div>}
          <div style={{ marginTop: 6 }}><StatusBadge status={invoice.meta.status} /></div>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9em" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${d.textColor}30` }}>
            <th style={{ textAlign: "left", padding: "10px 0", fontWeight: 500, opacity: 0.6 }}>Item</th>
            <th style={{ textAlign: "right", padding: "10px 0", fontWeight: 500, opacity: 0.6, width: 60 }}>Qty</th>
            <th style={{ textAlign: "right", padding: "10px 0", fontWeight: 500, opacity: 0.6, width: 100 }}>Price</th>
            <th style={{ textAlign: "right", padding: "10px 0", fontWeight: 500, opacity: 0.6, width: 110 }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it) => (
            <tr key={it.id} style={{ borderBottom: `1px solid ${d.textColor}10` }}>
              <td style={{ padding: "12px 0" }}>
                <div>{it.description || "—"}</div>
                {(it.taxPercent > 0 || it.discountPercent > 0) && (
                  <div style={{ fontSize: "0.75em", opacity: 0.6 }}>
                    {it.taxPercent > 0 && `Tax ${it.taxPercent}%`}
                    {it.taxPercent > 0 && it.discountPercent > 0 && " · "}
                    {it.discountPercent > 0 && `Disc ${it.discountPercent}%`}
                  </div>
                )}
              </td>
              <td style={{ padding: "12px 0", textAlign: "right" }}>{it.quantity}</td>
              <td style={{ padding: "12px 0", textAlign: "right" }}>{formatCurrency(it.unitPrice, c)}</td>
              <td style={{ padding: "12px 0", textAlign: "right" }}>{formatCurrency(lineTotal(it), c)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
        <div style={{ minWidth: 240, fontSize: "0.9em" }}>
          <Row label="Subtotal" value={formatCurrency(totals.subtotal, c)} />
          {totals.discount > 0 && <Row label="Discount" value={`-${formatCurrency(totals.discount, c)}`} />}
          <Row label="Tax" value={formatCurrency(totals.tax, c)} />
          {totals.shipping > 0 && <Row label="Shipping" value={formatCurrency(totals.shipping, c)} />}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: `1px solid ${d.textColor}30`, fontWeight: 600, fontSize: "1.05em" }}>
            <span>Total</span>
            <span style={{ color: d.primaryColor }}>{formatCurrency(totals.grandTotal, c)}</span>
          </div>
        </div>
      </div>

      <Footer invoice={invoice} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", opacity: 0.85 }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
