import type { TemplateProps } from "./shared";
import { StatusBadge, accentBackground, accentTextColor, formatCurrency, lineTotal, totalsFor } from "./shared";

export function ClassicTemplate({ invoice }: TemplateProps) {
  const totals = totalsFor(invoice);
  const c = invoice.meta.currency;
  const d = invoice.design;
  const align = d.logoPosition === "center" ? "center" : d.logoPosition === "right" ? "flex-end" : "flex-start";
  return (
    <div style={{ padding: "48px 56px", color: d.textColor }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: align, marginBottom: 24 }}>
        {invoice.business.logoDataUrl && (
          <img src={invoice.business.logoDataUrl} alt="" style={{ maxHeight: 64, marginBottom: 12 }} />
        )}
        <h1 style={{ fontSize: "2em", margin: 0, letterSpacing: "0.05em", color: d.primaryColor }}>
          INVOICE
        </h1>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 32, marginBottom: 32 }}>
        <div>
          <div style={{ fontSize: "0.8em", fontWeight: 600, color: d.primaryColor, marginBottom: 4 }}>
            FROM
          </div>
          <div style={{ fontWeight: 600 }}>{invoice.business.name}</div>
          <div style={{ whiteSpace: "pre-line", fontSize: "0.85em" }}>{invoice.business.address}</div>
          <div style={{ fontSize: "0.85em" }}>{invoice.business.email}</div>
          <div style={{ fontSize: "0.85em" }}>{invoice.business.phone}</div>
          {invoice.business.taxId && <div style={{ fontSize: "0.8em" }}>Tax ID: {invoice.business.taxId}</div>}
        </div>
        <div>
          <div style={{ fontSize: "0.8em", fontWeight: 600, color: d.primaryColor, marginBottom: 4 }}>
            BILL TO
          </div>
          <div style={{ fontWeight: 600 }}>{invoice.client.name}</div>
          {invoice.client.company && <div style={{ fontSize: "0.85em" }}>{invoice.client.company}</div>}
          <div style={{ whiteSpace: "pre-line", fontSize: "0.85em" }}>{invoice.client.address}</div>
          <div style={{ fontSize: "0.85em" }}>{invoice.client.email}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ marginBottom: 6 }}>
            <StatusBadge status={invoice.meta.status} />
          </div>
          <div style={{ fontSize: "0.85em" }}>
            <div><strong>Invoice #</strong> {invoice.meta.invoiceNumber}</div>
            <div><strong>Date</strong> {invoice.meta.invoiceDate}</div>
            <div><strong>Due</strong> {invoice.meta.dueDate}</div>
            {invoice.meta.poNumber && <div><strong>PO</strong> {invoice.meta.poNumber}</div>}
          </div>
        </div>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9em" }}>
        <thead>
          <tr style={{ background: accentBackground(invoice), color: accentTextColor(invoice) }}>
            <th style={{ textAlign: "left", padding: "8px 12px" }}>Description</th>
            <th style={{ textAlign: "right", padding: "8px 12px", width: 60 }}>Qty</th>
            <th style={{ textAlign: "right", padding: "8px 12px", width: 90 }}>Price</th>
            <th style={{ textAlign: "right", padding: "8px 12px", width: 60 }}>Tax</th>
            <th style={{ textAlign: "right", padding: "8px 12px", width: 60 }}>Disc</th>
            <th style={{ textAlign: "right", padding: "8px 12px", width: 100 }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it) => (
            <tr key={it.id} style={{ borderBottom: `1px solid ${d.primaryColor}20` }}>
              <td style={{ padding: "8px 12px" }}>{it.description || "—"}</td>
              <td style={{ padding: "8px 12px", textAlign: "right" }}>{it.quantity}</td>
              <td style={{ padding: "8px 12px", textAlign: "right" }}>{formatCurrency(it.unitPrice, c)}</td>
              <td style={{ padding: "8px 12px", textAlign: "right" }}>{it.taxPercent}%</td>
              <td style={{ padding: "8px 12px", textAlign: "right" }}>{it.discountPercent}%</td>
              <td style={{ padding: "8px 12px", textAlign: "right", fontWeight: 600 }}>
                {formatCurrency(lineTotal(it), c)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
        <div style={{ minWidth: 260, fontSize: "0.9em" }}>
          <Row label="Subtotal" value={formatCurrency(totals.subtotal, c)} />
          {totals.discount > 0 && <Row label="Discount" value={`-${formatCurrency(totals.discount, c)}`} />}
          <Row label="Tax" value={formatCurrency(totals.tax, c)} />
          {totals.shipping > 0 && <Row label="Shipping" value={formatCurrency(totals.shipping, c)} />}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 0",
              marginTop: 6,
              borderTop: `2px solid ${d.primaryColor}`,
              fontSize: "1.1em",
              fontWeight: 700,
              color: d.primaryColor,
            }}
          >
            <span>Total</span>
            <span>{formatCurrency(totals.grandTotal, c)}</span>
          </div>
        </div>
      </div>
      <Footer invoice={invoice} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

export function Footer({ invoice }: TemplateProps) {
  return (
    <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
      <div>
        {invoice.notes && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: "0.8em", color: invoice.design.primaryColor }}>NOTES</div>
            <div style={{ fontSize: "0.85em", whiteSpace: "pre-line" }}>{invoice.notes}</div>
          </div>
        )}
        {invoice.terms && (
          <div>
            <div style={{ fontWeight: 600, fontSize: "0.8em", color: invoice.design.primaryColor }}>TERMS</div>
            <div style={{ fontSize: "0.85em", whiteSpace: "pre-line" }}>{invoice.terms}</div>
          </div>
        )}
      </div>
      {invoice.signatureDataUrl && (
        <div style={{ textAlign: "right" }}>
          <img src={invoice.signatureDataUrl} alt="Signature" style={{ maxHeight: 70, marginLeft: "auto" }} />
          <div style={{ borderTop: `1px solid ${invoice.design.textColor}40`, marginTop: 4, paddingTop: 4, fontSize: "0.8em" }}>
            Authorized signature
          </div>
        </div>
      )}
    </div>
  );
}
