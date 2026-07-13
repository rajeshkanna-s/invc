import { Footer } from "./ClassicTemplate";
import type { TemplateProps } from "./shared";
import { StatusBadge, accentBackground, accentTextColor, formatCurrency, lineTotal, totalsFor } from "./shared";

export function BoldTemplate({ invoice }: TemplateProps) {
  const totals = totalsFor(invoice);
  const c = invoice.meta.currency;
  const d = invoice.design;
  return (
    <div style={{ color: d.textColor }}>
      <div
        style={{
          padding: "56px 64px 40px",
          borderLeft: `12px solid ${d.primaryColor}`,
          background: `${d.primaryColor}0a`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {invoice.business.logoDataUrl && (
              <img src={invoice.business.logoDataUrl} alt="" style={{ maxHeight: 56 }} />
            )}
            <div style={{ fontSize: "1.3em", fontWeight: 800, textTransform: "uppercase" }}>
              {invoice.business.name}
            </div>
          </div>
          <StatusBadge status={invoice.meta.status} />
        </div>
        <div style={{ marginTop: 28, fontSize: "3.4em", fontWeight: 900, lineHeight: 1, color: d.primaryColor, letterSpacing: "-0.03em" }}>
          INVOICE
        </div>
        <div style={{ marginTop: 6, fontSize: "0.9em", opacity: 0.75 }}>
          {invoice.meta.invoiceNumber} · Issued {invoice.meta.invoiceDate} · Due {invoice.meta.dueDate}
        </div>
      </div>

      <div style={{ padding: "32px 64px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, marginBottom: 28 }}>
          <Panel title="FROM" color={d.primaryColor}>
            <div style={{ fontWeight: 700 }}>{invoice.business.name}</div>
            <div style={{ whiteSpace: "pre-line", fontSize: "0.85em" }}>{invoice.business.address}</div>
            <div style={{ fontSize: "0.85em" }}>{invoice.business.email} · {invoice.business.phone}</div>
          </Panel>
          <Panel title="BILL TO" color={d.primaryColor}>
            <div style={{ fontWeight: 700 }}>{invoice.client.name}</div>
            {invoice.client.company && <div style={{ fontSize: "0.9em" }}>{invoice.client.company}</div>}
            <div style={{ whiteSpace: "pre-line", fontSize: "0.85em" }}>{invoice.client.address}</div>
            <div style={{ fontSize: "0.85em" }}>{invoice.client.email}</div>
          </Panel>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9em" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "10px 0", borderBottom: `3px solid ${d.primaryColor}` }}>Description</th>
              <th style={{ textAlign: "right", padding: "10px 0", borderBottom: `3px solid ${d.primaryColor}`, width: 60 }}>Qty</th>
              <th style={{ textAlign: "right", padding: "10px 0", borderBottom: `3px solid ${d.primaryColor}`, width: 100 }}>Price</th>
              <th style={{ textAlign: "right", padding: "10px 0", borderBottom: `3px solid ${d.primaryColor}`, width: 60 }}>Tax</th>
              <th style={{ textAlign: "right", padding: "10px 0", borderBottom: `3px solid ${d.primaryColor}`, width: 60 }}>Disc</th>
              <th style={{ textAlign: "right", padding: "10px 0", borderBottom: `3px solid ${d.primaryColor}`, width: 110 }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((it) => (
              <tr key={it.id} style={{ borderBottom: `1px solid ${d.primaryColor}22` }}>
                <td style={{ padding: "12px 0", fontWeight: 500 }}>{it.description || "—"}</td>
                <td style={{ padding: "12px 0", textAlign: "right" }}>{it.quantity}</td>
                <td style={{ padding: "12px 0", textAlign: "right" }}>{formatCurrency(it.unitPrice, c)}</td>
                <td style={{ padding: "12px 0", textAlign: "right" }}>{it.taxPercent}%</td>
                <td style={{ padding: "12px 0", textAlign: "right" }}>{it.discountPercent}%</td>
                <td style={{ padding: "12px 0", textAlign: "right", fontWeight: 700 }}>{formatCurrency(lineTotal(it), c)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
          <div style={{ minWidth: 300 }}>
            <Row label="Subtotal" value={formatCurrency(totals.subtotal, c)} />
            {totals.discount > 0 && <Row label="Discount" value={`-${formatCurrency(totals.discount, c)}`} />}
            <Row label="Tax" value={formatCurrency(totals.tax, c)} />
            {totals.shipping > 0 && <Row label="Shipping" value={formatCurrency(totals.shipping, c)} />}
            <div
              style={{
                marginTop: 10,
                padding: "16px 20px",
                background: accentBackground(invoice),
                color: accentTextColor(invoice),
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 800,
                fontSize: "1.2em",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              <span>Total</span>
              <span>{formatCurrency(totals.grandTotal, c)}</span>
            </div>
          </div>
        </div>

        <Footer invoice={invoice} />
      </div>
    </div>
  );
}

function Panel({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: 16, border: `2px solid ${color}30`, borderRadius: 6 }}>
      <div style={{ fontSize: "0.7em", fontWeight: 800, letterSpacing: "0.15em", color }}>{title}</div>
      <div style={{ marginTop: 6 }}>{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: "0.95em" }}>
      <span style={{ opacity: 0.7 }}>{label}</span>
      <span style={{ fontWeight: 500 }}>{value}</span>
    </div>
  );
}
