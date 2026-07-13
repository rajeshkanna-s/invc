import { forwardRef } from "react";
import { useInvoice } from "@/context/InvoiceContext";
import { computeLine, computeTotals } from "@/utils/calculations";
import { formatCurrency } from "@/utils/currencyFormatter";
import { formatDate } from "@/utils/dateFormat";

export const InvoicePreview = forwardRef<HTMLDivElement>(function InvoicePreview(_, ref) {
  const { invoice } = useInvoice();
  const { meta, business, client, items, notes } = invoice;
  const c = meta.currency;
  const totals = computeTotals(invoice);
  const accent = meta.primaryColor;
  const isDraft = meta.status === "draft";

  return (
    <div
      ref={ref}
      id="invoice-print-root"
      style={{
        width: 794,
        minHeight: 1123,
        margin: "0 auto",
        background: "#ffffff",
        color: "#0f172a",
        fontFamily: `"${meta.fontFamily}", Arial, sans-serif`,
        position: "relative",
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
        padding: "48px 56px",
        boxSizing: "border-box",
      }}
    >
      {isDraft && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%) rotate(-24deg)",
            fontSize: 140,
            fontWeight: 800,
            letterSpacing: 12,
            color: "#0f172a",
            opacity: 0.06,
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          DRAFT
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
        <div>
          <div style={{ fontSize: 42, fontWeight: 800, color: accent, letterSpacing: 1 }}>INVOICE</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginTop: 6 }}>{business.name}</div>
          <div style={{ fontSize: 12, color: "#64748b", whiteSpace: "pre-line", marginTop: 4 }}>{business.address}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          {business.logoDataUrl && (
            <img src={business.logoDataUrl} alt="" style={{ maxHeight: 56, marginBottom: 8, marginLeft: "auto" }} />
          )}
          <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 2, textTransform: "uppercase" }}>Invoice Number</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: accent }}>{meta.invoiceNumber}</div>
        </div>
      </div>

      <div style={{ height: 2, background: accent, opacity: 0.25, margin: "24px 0" }} />

      {/* Bill to + dates */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 24 }}>
        <div style={{ maxWidth: "60%" }}>
          <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 2, textTransform: "uppercase" }}>Bill To:</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>{client.name}</div>
          <div style={{ fontSize: 12, color: "#475569", whiteSpace: "pre-line", marginTop: 4 }}>{client.address}</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 12 }}>
          <div style={{ color: accent, marginBottom: 4 }}>
            <span style={{ color: "#94a3b8", marginRight: 6 }}>Issue Date</span>
            <b style={{ color: "#0f172a" }}>{formatDate(meta.issueDate, meta.dateFormat)}</b>
          </div>
          {meta.dueDate && (
            <div style={{ color: accent }}>
              <span style={{ color: "#94a3b8", marginRight: 6 }}>Due Date</span>
              <b style={{ color: "#0f172a" }}>{formatDate(meta.dueDate, meta.dateFormat)}</b>
            </div>
          )}
        </div>
      </div>

      {/* Items table */}
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 24, fontSize: 12 }}>
        <thead>
          <tr style={{ background: `${accent}15`, color: "#334155" }}>
            <Th style={{ textAlign: "left" }}>DESCRIPTION</Th>
            <Th>QTY</Th>
            <Th>UNIT PRICE</Th>
            <Th>TAX 1%</Th>
            <Th>TAX 2%</Th>
            <Th style={{ textAlign: "right" }}>TOTAL</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => {
            const g = computeLine(it, invoice.taxInclusive).gross;
            return (
              <tr key={it.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                <Td style={{ textAlign: "left" }}>{it.description || "—"}</Td>
                <Td style={{ color: accent, fontWeight: 600 }}>{it.quantity}</Td>
                <Td>{formatCurrency(it.unitPrice, c)}</Td>
                <Td>{it.taxEnabled ? `${it.tax1Percent}%` : "N/A"}</Td>
                <Td>{it.taxEnabled ? `${it.tax2Percent}%` : "N/A"}</Td>
                <Td style={{ textAlign: "right", fontWeight: 700 }}>{formatCurrency(g, c)}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
        <div style={{ width: 280, fontSize: 13 }}>
          <TotalRow label="Subtotal:" value={formatCurrency(totals.subtotal, c)} />
          <TotalRow label="Total Tax:" value={formatCurrency(totals.tax, c)} />
          {meta.discountPercent > 0 && (
            <TotalRow
              label={`Discount (${meta.discountPercent}%):`}
              value={`− ${formatCurrency(totals.discount, c)}`}
              color={accent}
            />
          )}
          <div style={{ height: 1, background: "#e2e8f0", margin: "10px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>Total:</span>
            <span style={{ fontSize: 22, fontWeight: 800, color: accent }}>{formatCurrency(totals.grandTotal, c)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {notes && (
        <div style={{ marginTop: 40 }}>
          <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>Notes:</div>
          <div style={{ fontSize: 11, color: "#475569", whiteSpace: "pre-line", lineHeight: 1.6 }}>{notes}</div>
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          bottom: 32,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          color: "#94a3b8",
          borderTop: "1px solid #e2e8f0",
          paddingTop: 12,
        }}
      >
        <span>Thank you for your business!</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
});

function Th({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <th style={{ padding: "10px 12px", fontSize: 10, letterSpacing: 1, textAlign: "center", fontWeight: 600, ...style }}>
      {children}
    </th>
  );
}
function Td({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <td style={{ padding: "12px", textAlign: "center", ...style }}>{children}</td>;
}
function TotalRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
      <span style={{ color: color ?? "#64748b" }}>{label}</span>
      <span style={{ color: color ?? "#0f172a", fontWeight: 600 }}>{value}</span>
    </div>
  );
}
