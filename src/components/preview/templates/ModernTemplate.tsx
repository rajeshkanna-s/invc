import { Footer } from "./ClassicTemplate";
import type { TemplateProps } from "./shared";
import { StatusBadge, accentBackground, accentTextColor, formatCurrency, lineTotal, totalsFor } from "./shared";

export function ModernTemplate({ invoice }: TemplateProps) {
  const totals = totalsFor(invoice);
  const c = invoice.meta.currency;
  const d = invoice.design;
  return (
    <div style={{ color: d.textColor }}>
      <div
        style={{
          background: accentBackground(invoice),
          color: accentTextColor(invoice),
          padding: "40px 56px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {invoice.business.logoDataUrl && (
            <img
              src={invoice.business.logoDataUrl}
              alt=""
              style={{ maxHeight: 56, background: "#fff", padding: 6, borderRadius: 8 }}
            />
          )}
          <div>
            <div style={{ fontSize: "1.4em", fontWeight: 700 }}>{invoice.business.name}</div>
            <div style={{ opacity: 0.85, fontSize: "0.8em" }}>{invoice.business.email}</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "2em", fontWeight: 700, letterSpacing: "0.05em" }}>INVOICE</div>
          <div style={{ opacity: 0.9, fontSize: "0.85em" }}>{invoice.meta.invoiceNumber}</div>
          <div style={{ marginTop: 4 }}>
            <StatusBadge status={invoice.meta.status} />
          </div>
        </div>
      </div>
      <div style={{ padding: "32px 56px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, marginBottom: 28 }}>
          <div>
            <div style={{ fontSize: "0.75em", fontWeight: 700, color: d.primaryColor, letterSpacing: "0.08em" }}>
              BILL TO
            </div>
            <div style={{ fontWeight: 600, marginTop: 6 }}>{invoice.client.name}</div>
            {invoice.client.company && <div style={{ fontSize: "0.85em" }}>{invoice.client.company}</div>}
            <div style={{ whiteSpace: "pre-line", fontSize: "0.85em", opacity: 0.8 }}>{invoice.client.address}</div>
          </div>
          <div>
            <div style={{ fontSize: "0.75em", fontWeight: 700, color: d.primaryColor, letterSpacing: "0.08em" }}>
              FROM
            </div>
            <div style={{ fontSize: "0.85em", whiteSpace: "pre-line", marginTop: 6, opacity: 0.85 }}>
              {invoice.business.address}
            </div>
          </div>
          <div>
            <div style={{ fontSize: "0.75em", fontWeight: 700, color: d.primaryColor, letterSpacing: "0.08em" }}>
              DETAILS
            </div>
            <div style={{ fontSize: "0.85em", marginTop: 6, lineHeight: 1.7 }}>
              <div>Issued: <strong>{invoice.meta.invoiceDate}</strong></div>
              <div>Due: <strong>{invoice.meta.dueDate}</strong></div>
              {invoice.meta.poNumber && <div>PO: <strong>{invoice.meta.poNumber}</strong></div>}
            </div>
          </div>
        </div>

        <div style={{ borderRadius: 8, overflow: "hidden", border: `1px solid ${d.primaryColor}20` }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9em" }}>
            <thead>
              <tr style={{ background: `${d.primaryColor}12` }}>
                <th style={{ textAlign: "left", padding: "10px 14px", color: d.primaryColor }}>Description</th>
                <th style={{ textAlign: "right", padding: "10px 14px", color: d.primaryColor, width: 60 }}>Qty</th>
                <th style={{ textAlign: "right", padding: "10px 14px", color: d.primaryColor, width: 100 }}>Price</th>
                <th style={{ textAlign: "right", padding: "10px 14px", color: d.primaryColor, width: 60 }}>Tax</th>
                <th style={{ textAlign: "right", padding: "10px 14px", color: d.primaryColor, width: 60 }}>Disc</th>
                <th style={{ textAlign: "right", padding: "10px 14px", color: d.primaryColor, width: 110 }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((it) => (
                <tr key={it.id} style={{ borderTop: `1px solid ${d.primaryColor}15` }}>
                  <td style={{ padding: "10px 14px" }}>{it.description || "—"}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right" }}>{it.quantity}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right" }}>{formatCurrency(it.unitPrice, c)}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right" }}>{it.taxPercent}%</td>
                  <td style={{ padding: "10px 14px", textAlign: "right" }}>{it.discountPercent}%</td>
                  <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 600 }}>
                    {formatCurrency(lineTotal(it), c)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
          <div style={{ minWidth: 280, fontSize: "0.9em" }}>
            <Row label="Subtotal" value={formatCurrency(totals.subtotal, c)} />
            {totals.discount > 0 && <Row label="Discount" value={`-${formatCurrency(totals.discount, c)}`} />}
            <Row label="Tax" value={formatCurrency(totals.tax, c)} />
            {totals.shipping > 0 && <Row label="Shipping" value={formatCurrency(totals.shipping, c)} />}
            <div
              style={{
                marginTop: 8,
                padding: "12px 16px",
                borderRadius: 8,
                background: accentBackground(invoice),
                color: accentTextColor(invoice),
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                fontSize: "1.05em",
              }}
            >
              <span>Total due</span>
              <span>{formatCurrency(totals.grandTotal, c)}</span>
            </div>
          </div>
        </div>

        <Footer invoice={invoice} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 4px" }}>
      <span style={{ opacity: 0.75 }}>{label}</span>
      <span style={{ fontWeight: 500 }}>{value}</span>
    </div>
  );
}
