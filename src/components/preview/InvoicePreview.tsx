import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInvoice } from "@/context/InvoiceContext";
import { computeLine, computeTotals } from "@/utils/calculations";
import { formatCurrency } from "@/utils/currencyFormatter";
import { formatDate } from "@/utils/dateFormat";
import type { Invoice } from "@/types/invoice";

// A4 aspect at 794px wide preview -> 1123px tall page
const A4_PX_HEIGHT = 1123;

export const InvoicePreview = forwardRef<HTMLDivElement>(function InvoicePreview(_, ref) {
  const { invoice } = useInvoice();
  const { meta } = invoice;
  const innerRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => innerRef.current as HTMLDivElement);

  const [pageCount, setPageCount] = useState(1);
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.scrollHeight;
      setPageCount(Math.max(1, Math.ceil(h / A4_PX_HEIGHT)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [invoice]);

  const style: CSSProperties = {
    width: 794,
    minHeight: 1123,
    margin: "0 auto",
    background: meta.backgroundColor,
    color: meta.fontColor,
    fontFamily: `"${meta.fontFamily}", Arial, sans-serif`,
    position: "relative",
    boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
    padding: "48px 56px",
    boxSizing: "border-box",
  };

  const body = (() => {
    switch (meta.templateStyle) {
      case "spreadsheet":
        return <Spreadsheet invoice={invoice} />;
      case "continental":
        return <Continental invoice={invoice} />;
      case "compact":
        return <Compact invoice={invoice} />;
      case "standard":
      default:
        return <Standard invoice={invoice} />;
    }
  })();

  const footerText = meta.footerText ?? "Thank you for your business!";
  const showFooter = meta.showFooter ?? true;

  return (
    <div style={{ position: "relative", width: 794, margin: "0 auto" }}>
      <div
        ref={innerRef}
        id="invoice-print-root"
        style={style}
        data-pdf-footer-text={footerText}
        data-pdf-show-footer={String(showFooter)}
      >
        {meta.status === "draft" && <DraftWatermark color={meta.fontColor} />}
        {body}
        {showFooter && <Footer color={meta.fontColor} text={footerText} pageCount={pageCount} />}
        {invoice.payment?.seal?.enabled && <PaidSeal date={invoice.payment.paidDate} />}
      </div>

      {/* Page break guides — visual only, not part of the exported PDF */}
      {pageCount > 1 && (
        <div className="print:hidden" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {Array.from({ length: pageCount - 1 }).map((_, i) => {
            const top = (i + 1) * A4_PX_HEIGHT;
            return (
              <div key={i} style={{ position: "absolute", left: 0, right: 0, top }}>
                <div style={{ borderTop: "2px dashed #94a3b8" }} />
                <div
                  style={{
                    position: "absolute",
                    right: 8,
                    top: 4,
                    fontSize: 10,
                    fontWeight: 600,
                    color: "#475569",
                    background: "#f1f5f9",
                    padding: "2px 8px",
                    borderRadius: 999,
                    boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                  }}
                >
                  Page {i + 2}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});



/* ---------------- Shared bits ---------------- */

function PaidSeal({ date }: { date?: string }) {
  const { invoice, dispatch } = useInvoice();
  const seal = invoice.payment?.seal;
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const startRef = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  if (!seal?.enabled) return null;
  const rotation = seal.rotation ?? -18;
  const style = seal.style ?? "classic";
  const color = seal.color ?? "#059669";
  const current = pos ?? { x: seal.x, y: seal.y };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    startRef.current = { px: e.clientX, py: e.clientY, ox: current.x, oy: current.y };
    setPos(current);
    e.preventDefault();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current) return;
    const dx = e.clientX - startRef.current.px;
    const dy = e.clientY - startRef.current.py;
    const nx = Math.max(20, Math.min(794 - 200, startRef.current.ox + dx));
    const ny = Math.max(20, Math.min(1123 - 100, startRef.current.oy + dy));
    setPos({ x: nx, y: ny });
  };
  const onPointerUp = () => {
    if (!startRef.current || !pos) return;
    startRef.current = null;
    dispatch({
      type: "PATCH_PAYMENT",
      patch: { seal: { enabled: true, x: pos.x, y: pos.y, rotation, style, color } },
    });
    setPos(null);
  };

  const wrapper: CSSProperties = {
    position: "absolute",
    left: current.x,
    top: current.y,
    transform: `rotate(${rotation}deg)`,
    transformOrigin: "center",
    cursor: "grab",
    touchAction: "none",
    userSelect: "none",
    color,
    fontFamily: '"Georgia", "Times New Roman", serif',
    fontWeight: 900,
    textAlign: "center",
    lineHeight: 1,
    filter: "contrast(1.05)",
  };

  // Subtle ink-bleed / distressed shadow (kept light so it looks like a stamp)
  const inkShadow = `0 0 0 0.5px ${withAlpha(color, 0.55)}, 0 1px 0 ${withAlpha(color, 0.15)}`;
  const paper = "rgba(255,255,255,0.15)";

  const dateEl = date ? (
    <div style={{ fontSize: 10, letterSpacing: 3, marginTop: 6, fontWeight: 700, opacity: 0.82, fontFamily: '"Courier New", monospace' }}>
      {date.toUpperCase()}
    </div>
  ) : null;

  let inner: ReactNode = null;
  if (style === "classic") {
    inner = (
      <div
        style={{
          padding: "12px 26px 10px",
          border: `3px double ${color}`,
          borderRadius: 4,
          background: paper,
          boxShadow: `inset 0 0 0 1px ${withAlpha(color, 0.4)}`,
          textShadow: inkShadow,
        }}
      >
        <div style={{ fontSize: 9, letterSpacing: 4, opacity: 0.75, marginBottom: 4, fontFamily: '"Helvetica", Arial, sans-serif' }}>
          ✦ RECEIVED WITH THANKS ✦
        </div>
        <div style={{ letterSpacing: 10, fontSize: 40, fontStyle: "italic" }}>PAID</div>
        {dateEl}
      </div>
    );
  } else if (style === "rounded") {
    inner = (
      <div
        style={{
          padding: "14px 34px 12px",
          border: `3px solid ${color}`,
          borderRadius: 999,
          background: paper,
          boxShadow: `inset 0 0 0 2px ${paper}, inset 0 0 0 3px ${withAlpha(color, 0.35)}`,
          textShadow: inkShadow,
        }}
      >
        <div style={{ letterSpacing: 8, fontSize: 34 }}>PAID</div>
        {date && (
          <div style={{ fontSize: 9, letterSpacing: 3, marginTop: 4, fontWeight: 700, opacity: 0.8, fontFamily: '"Courier New", monospace' }}>
            {date}
          </div>
        )}
      </div>
    );
  } else if (style === "round") {
    // Circular stamp with curved top text
    const size = 150;
    inner = (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          border: `3.5px solid ${color}`,
          boxShadow: `inset 0 0 0 2px ${paper}, inset 0 0 0 4px ${withAlpha(color, 0.35)}`,
          background: paper,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textShadow: inkShadow,
        }}
      >
        <svg viewBox="0 0 150 150" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <path id="seal-top" d="M 20,75 A 55,55 0 0 1 130,75" fill="none" />
            <path id="seal-bot" d="M 20,80 A 55,55 0 0 0 130,80" fill="none" />
          </defs>
          <text fill={color} fontSize="11" fontFamily="Georgia, serif" fontWeight="700" letterSpacing="4">
            <textPath href="#seal-top" startOffset="50%" textAnchor="middle">✦ RECEIVED · WITH · THANKS ✦</textPath>
          </text>
          <text fill={color} fontSize="9" fontFamily="Courier New, monospace" fontWeight="700" letterSpacing="3">
            <textPath href="#seal-bot" startOffset="50%" textAnchor="middle">{date ? date.toUpperCase() : ""}</textPath>
          </text>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <div style={{ width: 60, height: 1, background: color, opacity: 0.5 }} />
          <div style={{ letterSpacing: 6, fontSize: 26, fontStyle: "italic" }}>PAID</div>
          <div style={{ width: 60, height: 1, background: color, opacity: 0.5 }} />
        </div>
      </div>
    );
  } else if (style === "badge") {
    // Double-ring official badge with star crown
    const size = 160;
    inner = (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          border: `3px solid ${color}`,
          boxShadow: `inset 0 0 0 5px ${paper}, inset 0 0 0 6px ${color}, inset 0 0 0 10px ${paper}, inset 0 0 0 11px ${withAlpha(color, 0.55)}`,
          background: paper,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textShadow: inkShadow,
          gap: 2,
        }}
      >
        <div style={{ fontSize: 12, letterSpacing: 3, opacity: 0.8, fontFamily: '"Helvetica", Arial, sans-serif' }}>★ ★ ★</div>
        <div style={{ fontSize: 9, letterSpacing: 4, opacity: 0.75, fontFamily: '"Helvetica", Arial, sans-serif' }}>VERIFIED</div>
        <div style={{ letterSpacing: 6, fontSize: 28, fontStyle: "italic", marginTop: 2 }}>PAID</div>
        <div style={{ width: 70, height: 1, background: color, opacity: 0.5, marginTop: 2 }} />
        {date && (
          <div style={{ fontSize: 8, letterSpacing: 2, fontWeight: 700, opacity: 0.8, fontFamily: '"Courier New", monospace' }}>
            {date}
          </div>
        )}
      </div>
    );
  } else if (style === "ribbon") {
    inner = (
      <div style={{ position: "relative", display: "inline-block", paddingLeft: 14, paddingRight: 14 }}>
        {/* Left notch */}
        <span
          style={{
            position: "absolute",
            left: 0,
            top: "50%",
            transform: "translateY(-50%)",
            width: 0,
            height: 0,
            borderTop: "26px solid transparent",
            borderBottom: "26px solid transparent",
            borderRight: `14px solid ${color}`,
          }}
        />
        {/* Right notch */}
        <span
          style={{
            position: "absolute",
            right: 0,
            top: "50%",
            transform: "translateY(-50%)",
            width: 0,
            height: 0,
            borderTop: "26px solid transparent",
            borderBottom: "26px solid transparent",
            borderLeft: `14px solid ${color}`,
          }}
        />
        <div
          style={{
            position: "relative",
            padding: "12px 28px 10px",
            background: color,
            color: "#fff",
            boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.35), inset 0 0 0 2px ${color}, 0 2px 0 ${withAlpha(color, 0.45)}`,
          }}
        >
          <div style={{ fontSize: 8, letterSpacing: 4, opacity: 0.85, marginBottom: 2, fontFamily: '"Helvetica", Arial, sans-serif' }}>
            SETTLED · IN · FULL
          </div>
          <div style={{ letterSpacing: 8, fontSize: 30, fontStyle: "italic" }}>PAID</div>
          {date && (
            <div style={{ fontSize: 9, letterSpacing: 3, marginTop: 4, fontWeight: 700, opacity: 0.9, fontFamily: '"Courier New", monospace' }}>
              {date}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      data-pdf-seal
      style={wrapper}
    >
      {inner}
    </div>
  );
}

function DraftWatermark({ color }: { color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%) rotate(-24deg)",
        fontSize: 140,
        fontWeight: 800,
        letterSpacing: 12,
        color,
        opacity: 0.06,
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
    >
      DRAFT
    </div>
  );
}

function Footer({ color, text, pageCount }: { color: string; text: string; pageCount: number }) {
  return (
    <div
      data-pdf-footer
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom: 32,
        display: "flex",
        justifyContent: "space-between",
        fontSize: 10,
        color,
        opacity: 0.55,
        borderTop: "1px solid #e2e8f0",
        paddingTop: 12,
      }}
    >
      <span>{text}</span>
      <span>Page {pageCount} of {pageCount}</span>
    </div>
  );
}



function useCommon(invoice: Invoice) {
  const totals = computeTotals(invoice);
  const c = invoice.meta.currency;
  const label = invoice.meta.labelColor;
  const font = invoice.meta.fontColor;
  const accent = invoice.meta.primaryColor;
  const muted = withAlpha(font, 0.6);
  return { totals, c, label, font, accent, muted };
}

function withAlpha(hex: string, a: number) {
  // #rrggbb -> rgba
  const m = /^#?([\da-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function TotalsBlock({ invoice, align = "right" }: { invoice: Invoice; align?: "right" | "left" }) {
  const { totals, c, label, font, accent, muted } = useCommon(invoice);
  return (
    <div data-pdf-block="totals" style={{ display: "flex", justifyContent: align === "right" ? "flex-end" : "flex-start", marginTop: 24 }}>
      <div style={{ width: 300, fontSize: 13 }}>
        <Row l="Subtotal:" v={formatCurrency(totals.subtotal, c)} lc={muted} vc={font} />
        <Row l="Total Tax:" v={formatCurrency(totals.tax, c)} lc={muted} vc={font} />
        {invoice.meta.discountPercent > 0 && (
          <Row
            l={`Discount (${invoice.meta.discountPercent}%):`}
            v={`− ${formatCurrency(totals.discount, c)}`}
            lc={muted}
            vc={accent}
          />
        )}
        <div style={{ height: 1, background: withAlpha(font, 0.15), margin: "10px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: label }}>Total:</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: accent }}>
            {formatCurrency(totals.grandTotal, c)}
          </span>
        </div>
      </div>
    </div>
  );
}

function Row({ l, v, lc, vc }: { l: string; v: string; lc: string; vc: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
      <span style={{ color: lc }}>{l}</span>
      <span style={{ color: vc, fontWeight: 600 }}>{v}</span>
    </div>
  );
}

function NotesBlock({ notes, labelColor, fontColor }: { notes: string; labelColor: string; fontColor: string }) {
  if (!notes) return null;
  return (
    <div data-pdf-block="notes" style={{ marginTop: 40 }}>
      <div style={{ fontSize: 10, color: withAlpha(labelColor, 0.6), letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>
        Notes:
      </div>
      <div style={{ fontSize: 11, color: withAlpha(fontColor, 0.75), whiteSpace: "pre-line", lineHeight: 1.6 }}>
        {notes}
      </div>
    </div>
  );
}

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash", upi: "UPI", neft: "NEFT", imps: "IMPS", cheque: "Cheque", card: "Card", other: "Other",
};

function PaymentBlock({ invoice, labelColor, fontColor }: { invoice: Invoice; labelColor: string; fontColor: string }) {
  const p = invoice.payment;
  const isPaid = invoice.meta.status === "paid";
  if (!isPaid && !p?.method) return null;
  const method = p?.method ? METHOD_LABELS[p.method] ?? p.method : null;
  return (
    <div data-pdf-block="payment" style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <span style={{ display: "inline-block", padding: "4px 10px", borderRadius: 999, background: "#059669", color: "#fff", fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>
        PAID
      </span>
      {method && (
        <span style={{ fontSize: 11, color: withAlpha(fontColor, 0.8) }}>
          <span style={{ color: withAlpha(labelColor, 0.6), textTransform: "uppercase", letterSpacing: 1, marginRight: 6 }}>via</span>
          <span style={{ fontWeight: 600 }}>{method}</span>
        </span>
      )}
      {p?.reference && (
        <span style={{ fontSize: 11, color: withAlpha(fontColor, 0.8) }}>
          <span style={{ color: withAlpha(labelColor, 0.6), textTransform: "uppercase", letterSpacing: 1, marginRight: 6 }}>Ref</span>
          <span style={{ fontWeight: 600 }}>{p.reference}</span>
        </span>
      )}
      {p?.paidDate && (
        <span style={{ fontSize: 11, color: withAlpha(fontColor, 0.8) }}>
          <span style={{ color: withAlpha(labelColor, 0.6), textTransform: "uppercase", letterSpacing: 1, marginRight: 6 }}>on</span>
          <span style={{ fontWeight: 600 }}>{p.paidDate}</span>
        </span>
      )}
    </div>
  );
}

function Th({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <th style={{ padding: "10px 12px", fontSize: 10, letterSpacing: 1, textAlign: "center", fontWeight: 600, ...style }}>
      {children}
    </th>
  );
}
function Td({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <td style={{ padding: "12px", textAlign: "center", ...style }}>{children}</td>;
}

/* ---------------- STANDARD (original) ---------------- */

function Standard({ invoice }: { invoice: Invoice }) {
  const { meta, business, client, items, notes } = invoice;
  const { c, label, font, accent, muted } = useCommon(invoice);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
        <div>
          <div style={{ fontSize: 42, fontWeight: 800, color: accent, letterSpacing: 1 }}>INVOICE</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: label, marginTop: 6 }}>{business.name}</div>
          <div style={{ fontSize: 12, color: muted, whiteSpace: "pre-line", marginTop: 4 }}>{business.address}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          {business.logoDataUrl && (
            <img src={business.logoDataUrl} alt="" style={{ maxHeight: 56, marginBottom: 8, marginLeft: "auto" }} />
          )}
          <div style={{ fontSize: 10, color: withAlpha(label, 0.6), letterSpacing: 2, textTransform: "uppercase" }}>Invoice Number</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: accent }}>{meta.invoiceNumber}</div>
        </div>
      </div>

      <div style={{ height: 2, background: accent, opacity: 0.25, margin: "24px 0" }} />

      <div style={{ display: "flex", justifyContent: "space-between", gap: 24 }}>
        <div style={{ maxWidth: "60%" }}>
          <div style={{ fontSize: 10, color: withAlpha(label, 0.6), letterSpacing: 2, textTransform: "uppercase" }}>Bill To:</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6, color: label }}>{client.name}</div>
          <div style={{ fontSize: 12, color: muted, whiteSpace: "pre-line", marginTop: 4 }}>{client.address}</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 12 }}>
          <div style={{ marginBottom: 4 }}>
            <span style={{ color: withAlpha(label, 0.6), marginRight: 6 }}>Issue Date</span>
            <b style={{ color: font }}>{formatDate(meta.issueDate, meta.dateFormat)}</b>
          </div>
          {meta.dueDate && (meta.showDueDate ?? true) && (
            <div>
              <span style={{ color: withAlpha(label, 0.6), marginRight: 6 }}>Due Date</span>
              <b style={{ color: font }}>{formatDate(meta.dueDate, meta.dateFormat)}</b>
            </div>
          )}
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 24, fontSize: 12, color: font }}>
        <thead>
          <tr style={{ background: withAlpha(accent, 0.08), color: label }}>
            <Th style={{ textAlign: "left" }}>DESCRIPTION</Th>
            <Th>QTY</Th>
            <Th>UNIT PRICE</Th>
            {(meta.taxColumns ?? "both") !== "tax2" && <Th>TAX 1%</Th>}
            {(meta.taxColumns ?? "both") !== "tax1" && <Th>TAX 2%</Th>}
            <Th style={{ textAlign: "right" }}>TOTAL</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => {
            const g = computeLine(it, invoice.taxInclusive).gross;
            return (
              <tr data-pdf-row key={it.id} style={{ borderBottom: `1px solid ${withAlpha(font, 0.1)}` }}>
                <Td style={{ textAlign: "left" }}>{it.description || "—"}</Td>
                <Td style={{ color: accent, fontWeight: 600 }}>{it.quantity}</Td>
                <Td>{formatCurrency(it.unitPrice, c)}</Td>
                {(meta.taxColumns ?? "both") !== "tax2" && <Td>{it.taxEnabled ? `${it.tax1Percent}%` : "N/A"}</Td>}
                {(meta.taxColumns ?? "both") !== "tax1" && <Td>{it.taxEnabled ? `${it.tax2Percent}%` : "N/A"}</Td>}
                <Td style={{ textAlign: "right", fontWeight: 700 }}>{formatCurrency(g, c)}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>


      <TotalsBlock invoice={invoice} />
      <PaymentBlock invoice={invoice} labelColor={label} fontColor={font} />
      <NotesBlock notes={notes} labelColor={label} fontColor={font} />
    </>
  );
}

/* ---------------- SPREADSHEET ---------------- */

function Spreadsheet({ invoice }: { invoice: Invoice }) {
  const { meta, business, client, items, notes } = invoice;
  const { c, label, font, accent, muted } = useCommon(invoice);
  const border = `1px solid ${withAlpha(font, 0.25)}`;
  const cell: CSSProperties = { border, padding: "8px 10px", fontSize: 12 };
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
        <div>
          {business.logoDataUrl && (
            <img src={business.logoDataUrl} alt="" style={{ maxHeight: 48, marginBottom: 6 }} />
          )}
          <div style={{ fontSize: 16, fontWeight: 700, color: label }}>{business.name}</div>
          <div style={{ fontSize: 11, color: muted, whiteSpace: "pre-line", marginTop: 4 }}>{business.address}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: accent, letterSpacing: 1 }}>TAX INVOICE</div>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 20 }}>
        <tbody>
          <tr>
            <td style={{ ...cell, width: "50%" }}>
              <div style={{ fontSize: 10, color: withAlpha(label, 0.6), textTransform: "uppercase", letterSpacing: 1 }}>Bill To</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: label, marginTop: 2 }}>{client.name}</div>
              <div style={{ fontSize: 11, color: muted, whiteSpace: "pre-line" }}>{client.address}</div>
            </td>
            <td style={cell}>
              <MetaRow k="Invoice#" v={meta.invoiceNumber} muted={muted} font={font} />
              <MetaRow k="Invoice Date" v={formatDate(meta.issueDate, meta.dateFormat)} muted={muted} font={font} />
              {meta.dueDate && (meta.showDueDate ?? true) && <MetaRow k="Due Date" v={formatDate(meta.dueDate, meta.dateFormat)} muted={muted} font={font} />}
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16, fontSize: 12, color: font }}>
        <thead>
          <tr style={{ background: withAlpha(accent, 0.1), color: label }}>
            <th style={{ ...cell, textAlign: "left" }}>Item &amp; Description</th>
            <th style={cell}>Qty</th>
            <th style={cell}>Rate</th>
            <th style={{ ...cell, textAlign: "right" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => {
            const g = computeLine(it, invoice.taxInclusive).gross;
            return (
              <tr data-pdf-row key={it.id}>
                <td style={{ ...cell, textAlign: "left" }}>{it.description || "—"}</td>
                <td style={{ ...cell, textAlign: "center" }}>{it.quantity}</td>
                <td style={{ ...cell, textAlign: "center" }}>{formatCurrency(it.unitPrice, c)}</td>
                <td style={{ ...cell, textAlign: "right", fontWeight: 600 }}>{formatCurrency(g, c)}</td>
              </tr>
            );
          })}
          {Array.from({ length: Math.max(0, 4 - items.length) }).map((_, i) => (
            <tr key={`e${i}`}>
              <td style={cell}>&nbsp;</td>
              <td style={cell}></td>
              <td style={cell}></td>
              <td style={cell}></td>
            </tr>
          ))}
        </tbody>
      </table>

      <TotalsBlock invoice={invoice} />
      <PaymentBlock invoice={invoice} labelColor={label} fontColor={font} />
      <NotesBlock notes={notes} labelColor={label} fontColor={font} />
    </>
  );
}

function MetaRow({ k, v, muted, font }: { k: string; v: string; muted: string; font: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, padding: "3px 0" }}>
      <span style={{ color: muted }}>{k}</span>
      <span style={{ color: font, fontWeight: 600 }}>{v}</span>
    </div>
  );
}

/* ---------------- CONTINENTAL ---------------- */

function Continental({ invoice }: { invoice: Invoice }) {
  const { meta, business, client, items, notes } = invoice;
  const { totals, c, label, font, accent, muted } = useCommon(invoice);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: label }}>{business.name}</div>
          <div style={{ fontSize: 11, color: muted, whiteSpace: "pre-line", marginTop: 4 }}>{business.address}</div>
          <div style={{ marginTop: 18, fontSize: 34, fontWeight: 800, color: label, letterSpacing: 1 }}>INVOICE</div>
          <div style={{ fontSize: 13, color: accent, fontWeight: 600 }}>#{meta.invoiceNumber}</div>
          <div style={{ marginTop: 12, fontSize: 11, color: muted }}>Balance Due</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: label }}>{formatCurrency(totals.grandTotal, c)}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          {business.logoDataUrl && (
            <img src={business.logoDataUrl} alt="" style={{ maxHeight: 64, marginLeft: "auto" }} />
          )}
        </div>
      </div>

      <div style={{ height: 1, background: withAlpha(font, 0.15), margin: "20px 0" }} />

      <div style={{ display: "flex", justifyContent: "space-between", gap: 24, fontSize: 12 }}>
        <div>
          <div style={{ fontSize: 10, color: muted, textTransform: "uppercase", letterSpacing: 1 }}>Bill To</div>
          <div style={{ fontWeight: 700, color: label, marginTop: 4 }}>{client.name}</div>
          <div style={{ color: muted, whiteSpace: "pre-line" }}>{client.address}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <MetaRow k="Invoice Date" v={formatDate(meta.issueDate, meta.dateFormat)} muted={muted} font={font} />
          {meta.dueDate && (meta.showDueDate ?? true) && <MetaRow k="Due Date" v={formatDate(meta.dueDate, meta.dateFormat)} muted={muted} font={font} />}
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 22, fontSize: 12, color: font }}>
        <thead>
          <tr style={{ background: label, color: invoice.meta.backgroundColor }}>
            <Th style={{ textAlign: "left" }}>Item &amp; Description</Th>
            <Th>Qty</Th>
            <Th>Rate</Th>
            <Th style={{ textAlign: "right" }}>Amount</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => {
            const g = computeLine(it, invoice.taxInclusive).gross;
            return (
              <tr data-pdf-row key={it.id} style={{ borderBottom: `1px solid ${withAlpha(font, 0.1)}` }}>
                <Td style={{ textAlign: "left", color: accent, fontWeight: 600 }}>{it.description || "—"}</Td>
                <Td>{it.quantity}</Td>
                <Td>{formatCurrency(it.unitPrice, c)}</Td>
                <Td style={{ textAlign: "right", fontWeight: 700 }}>{formatCurrency(g, c)}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <TotalsBlock invoice={invoice} />
      <PaymentBlock invoice={invoice} labelColor={label} fontColor={font} />
      <NotesBlock notes={notes} labelColor={label} fontColor={font} />
    </>
  );
}

/* ---------------- COMPACT ---------------- */

function Compact({ invoice }: { invoice: Invoice }) {
  const { meta, business, client, items, notes } = invoice;
  const { c, label, font, accent, muted } = useCommon(invoice);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
        <div>
          {business.logoDataUrl && (
            <img src={business.logoDataUrl} alt="" style={{ maxHeight: 56, marginBottom: 8 }} />
          )}
          <div style={{ fontSize: 13, fontWeight: 700, color: label }}>{business.name}</div>
          <div style={{ fontSize: 11, color: muted, whiteSpace: "pre-line", marginTop: 2 }}>{business.address}</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 12 }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: label }}>INVOICE</div>
          <MetaRow k="Invoice#" v={meta.invoiceNumber} muted={muted} font={font} />
          <MetaRow k="Invoice Date" v={formatDate(meta.issueDate, meta.dateFormat)} muted={muted} font={font} />
          {meta.dueDate && (meta.showDueDate ?? true) && <MetaRow k="Due Date" v={formatDate(meta.dueDate, meta.dateFormat)} muted={muted} font={font} />}
        </div>
      </div>

      <div style={{ marginTop: 16, fontSize: 11 }}>
        <div style={{ color: muted, textTransform: "uppercase", letterSpacing: 1 }}>Bill To</div>
        <div style={{ fontWeight: 700, color: label, marginTop: 2 }}>{client.name}</div>
        <div style={{ color: muted, whiteSpace: "pre-line" }}>{client.address}</div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16, fontSize: 12, color: font }}>
        <thead>
          <tr style={{ background: withAlpha(accent, 0.08), color: label }}>
            <Th style={{ textAlign: "left" }}>Item &amp; Description</Th>
            <Th>Qty</Th>
            <Th>Rate</Th>
            <Th style={{ textAlign: "right" }}>Amount</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => {
            const g = computeLine(it, invoice.taxInclusive).gross;
            return (
              <tr data-pdf-row key={it.id} style={{ borderBottom: `1px solid ${withAlpha(font, 0.08)}` }}>
                <Td style={{ textAlign: "left", color: accent, fontWeight: 600 }}>{it.description || "—"}</Td>
                <Td>{it.quantity}</Td>
                <Td>{formatCurrency(it.unitPrice, c)}</Td>
                <Td style={{ textAlign: "right", fontWeight: 700 }}>{formatCurrency(g, c)}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <TotalsBlock invoice={invoice} />
      <PaymentBlock invoice={invoice} labelColor={label} fontColor={font} />
      <NotesBlock notes={notes} labelColor={label} fontColor={font} />
    </>
  );
}
