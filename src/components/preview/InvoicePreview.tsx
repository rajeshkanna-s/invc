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

  // Font-size scaling: multiplies every inline px font-size so the whole
  // invoice text can be small / medium / big / moreBig without altering layout width.
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const scale =
      meta.fontScale === "small" ? 0.85 :
      meta.fontScale === "big" ? 1.15 :
      meta.fontScale === "moreBig" ? 1.32 : 1;
    const nodes = el.querySelectorAll<HTMLElement>("*");
    nodes.forEach((node) => {
      if (node.dataset.origFs === undefined) {
        node.dataset.origFs = node.style.fontSize || "";
      }
      const base = node.dataset.origFs;
      if (base && base.endsWith("px")) {
        const n = parseFloat(base);
        if (!Number.isNaN(n)) node.style.fontSize = `${n * scale}px`;
      }
    });
  }, [invoice, meta.fontScale]);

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
  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = meta.status !== "paid" && meta.status !== "draft" && meta.dueDate < today;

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
        {isOverdue && <OverdueWatermark color={meta.fontColor} />}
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
    fontWeight: 900,
    textAlign: "center",
    lineHeight: 1,
  };

  const dateEl = date ? (
    <div style={{ fontSize: 9, letterSpacing: 2, marginTop: 4, fontWeight: 700, opacity: 0.85 }}>
      {date}
    </div>
  ) : null;

  let inner: ReactNode = null;
  if (style === "classic") {
    inner = (
      <div style={{ padding: "10px 22px", border: `4px double ${color}`, borderRadius: 6, background: "rgba(255,255,255,0.35)", letterSpacing: 6, fontSize: 34 }}>
        PAID
        {dateEl}
      </div>
    );
  } else if (style === "rounded") {
    inner = (
      <div style={{ padding: "12px 26px", border: `3px solid ${color}`, borderRadius: 999, background: "rgba(255,255,255,0.35)", letterSpacing: 5, fontSize: 30 }}>
        PAID
        {dateEl}
      </div>
    );
  } else if (style === "round") {
    inner = (
      <div style={{ width: 130, height: 130, borderRadius: "50%", border: `4px solid ${color}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.35)", letterSpacing: 4, fontSize: 26 }}>
        PAID
        {dateEl}
      </div>
    );
  } else if (style === "badge") {
    inner = (
      <div style={{ width: 140, height: 140, borderRadius: "50%", border: `3px solid ${color}`, boxShadow: `inset 0 0 0 6px rgba(255,255,255,0.6), inset 0 0 0 8px ${color}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.35)", letterSpacing: 4, fontSize: 26 }}>
        <span style={{ fontSize: 10, letterSpacing: 3, opacity: 0.7 }}>★ VERIFIED ★</span>
        <span style={{ marginTop: 2 }}>PAID</span>
        {dateEl}
      </div>
    );
  } else if (style === "ribbon") {
    inner = (
      <div style={{ position: "relative", padding: "12px 32px", background: color, color: "#fff", letterSpacing: 6, fontSize: 30, boxShadow: `0 2px 0 ${withAlpha(color, 0.5)}` }}>
        <span style={{ position: "absolute", left: -10, top: "50%", transform: "translateY(-50%) rotate(45deg)", width: 20, height: 20, background: color, opacity: 0.6 }} />
        <span style={{ position: "absolute", right: -10, top: "50%", transform: "translateY(-50%) rotate(45deg)", width: 20, height: 20, background: color, opacity: 0.6 }} />
        <span style={{ position: "relative" }}>PAID</span>
        {date && (
          <div style={{ fontSize: 9, letterSpacing: 2, marginTop: 4, fontWeight: 700, position: "relative" }}>
            {date}
          </div>
        )}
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

function OverdueWatermark({ color }: { color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%) rotate(-24deg)",
        fontSize: 120,
        fontWeight: 900,
        letterSpacing: 8,
        color: "#dc2626",
        opacity: 0.08,
        pointerEvents: "none",
        whiteSpace: "nowrap",
        zIndex: 1,
      }}
    >
      OVERDUE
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
  const paidAmount = totals.amountDue;
  return { totals, paidAmount, c, label, font, accent, muted };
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
  const { totals, paidAmount, c, label, font, accent, muted } = useCommon(invoice);
  return (
    <div data-pdf-block="totals" style={{ display: "flex", justifyContent: align === "right" ? "flex-end" : "flex-start", marginTop: 24 }}>
      <div style={{ width: 300, fontSize: 13 }}>
        <Row l="Subtotal:" v={formatCurrency(totals.subtotal, c)} lc={muted} vc={font} />
        {(invoice.meta.taxColumns ?? "both") !== "none" && (
          <Row l="Total Tax:" v={formatCurrency(totals.tax, c)} lc={muted} vc={font} />
        )}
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
        {totals.advancePaid > 0 && (
          <>
            <div style={{ marginTop: 8 }}>
              <Row l={`${invoice.payment?.advanceLabel?.trim() || "Advance Paid"}:`} v={`− ${formatCurrency(totals.advancePaid, c)}`} lc={muted} vc={accent} />
            </div>
            <div style={{ height: 1, background: withAlpha(font, 0.15), margin: "6px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: label }}>
                {invoice.meta.status === "paid" ? "Balance Due Paid:" : "Balance Due:"}
              </span>
              <span style={{ fontSize: 18, fontWeight: 800, color: accent }}>
                {invoice.meta.status === "paid" ? formatCurrency(paidAmount, c) : formatCurrency(totals.amountDue, c)}
              </span>
            </div>
          </>
        )}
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
        <div style={{ textAlign: "right", fontSize: 12, minWidth: 220 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 24, marginBottom: 4 }}>
            <span style={{ color: withAlpha(label, 0.6), whiteSpace: "nowrap" }}>Issue Date</span>
            <b style={{ color: font, whiteSpace: "nowrap" }}>{formatDate(meta.issueDate, meta.dateFormat)}</b>
          </div>
          {meta.dueDate && (meta.showDueDate ?? true) && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 24 }}>
              <span style={{ color: withAlpha(label, 0.6), whiteSpace: "nowrap" }}>Due Date</span>
              <b style={{ color: font, whiteSpace: "nowrap" }}>{formatDate(meta.dueDate, meta.dateFormat)}</b>
            </div>
          )}
        </div>
      </div>

      {invoice.customColumns?.length ? (
        <CustomTable invoice={invoice} variant="standard" />
      ) : (
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 24, fontSize: 12, color: font }}>
        <thead>
          <tr style={{ background: withAlpha(accent, 0.08), color: label }}>
            <Th style={{ textAlign: "left" }}>DESCRIPTION</Th>
            <Th>QTY</Th>
            <Th>UNIT PRICE</Th>
            {(meta.taxColumns ?? "both") !== "tax2" && (meta.taxColumns ?? "both") !== "none" && <Th>{(meta.tax1Label ?? "SGST").toUpperCase()} %</Th>}
            {(meta.taxColumns ?? "both") !== "tax1" && (meta.taxColumns ?? "both") !== "none" && <Th>{(meta.tax2Label ?? "CGST").toUpperCase()} %</Th>}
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
                {(meta.taxColumns ?? "both") !== "tax2" && (meta.taxColumns ?? "both") !== "none" && <Td>{it.taxEnabled ? `${it.tax1Percent}%` : "N/A"}</Td>}
                {(meta.taxColumns ?? "both") !== "tax1" && (meta.taxColumns ?? "both") !== "none" && <Td>{it.taxEnabled ? `${it.tax2Percent}%` : "N/A"}</Td>}
                <Td style={{ textAlign: "right", fontWeight: 700 }}>{formatCurrency(g, c)}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>
      )}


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

      {invoice.customColumns?.length ? (
        <CustomTable invoice={invoice} variant="spreadsheet" />
      ) : (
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
      )}

      <TotalsBlock invoice={invoice} />
      <PaymentBlock invoice={invoice} labelColor={label} fontColor={font} />
      <NotesBlock notes={notes} labelColor={label} fontColor={font} />
    </>
  );
}

function MetaRow({ k, v, muted, font }: { k: string; v: string; muted: string; font: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 24, fontSize: 11, padding: "3px 0" }}>
      <span style={{ color: muted, whiteSpace: "nowrap" }}>{k}</span>
      <span style={{ color: font, fontWeight: 600, whiteSpace: "nowrap" }}>{v}</span>
    </div>
  );
}

/* ---------------- CONTINENTAL ---------------- */

function Continental({ invoice }: { invoice: Invoice }) {
  const { meta, business, client, items, notes } = invoice;
  const { totals, paidAmount, c, label, font, accent, muted } = useCommon(invoice);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: label }}>{business.name}</div>
          <div style={{ fontSize: 11, color: muted, whiteSpace: "pre-line", marginTop: 4 }}>{business.address}</div>
          <div style={{ marginTop: 18, fontSize: 34, fontWeight: 800, color: label, letterSpacing: 1 }}>INVOICE</div>
          <div style={{ fontSize: 13, color: accent, fontWeight: 600 }}>#{meta.invoiceNumber}</div>
          <div style={{ marginTop: 12, fontSize: 11, color: muted }}>
            {invoice.meta.status === "paid" ? "Balance Due Paid" : "Balance Due"}
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: label }}>
            {invoice.meta.status === "paid" ? formatCurrency(paidAmount, c) : formatCurrency(totals.amountDue, c)}
          </div>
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
        <div style={{ minWidth: 240 }}>
          <MetaRow k="Invoice Date" v={formatDate(meta.issueDate, meta.dateFormat)} muted={muted} font={font} />
          {meta.dueDate && (meta.showDueDate ?? true) && <MetaRow k="Due Date" v={formatDate(meta.dueDate, meta.dateFormat)} muted={muted} font={font} />}
        </div>
      </div>

      {invoice.customColumns?.length ? (
        <CustomTable invoice={invoice} variant="continental" />
      ) : (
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
      )}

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
        <div style={{ fontSize: 12, minWidth: 240 }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: label, textAlign: "right", marginBottom: 6 }}>INVOICE</div>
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

      {invoice.customColumns?.length ? (
        <CustomTable invoice={invoice} variant="compact" />
      ) : (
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
      )}

      <TotalsBlock invoice={invoice} />
      <PaymentBlock invoice={invoice} labelColor={label} fontColor={font} />
      <NotesBlock notes={notes} labelColor={label} fontColor={font} />
    </>
  );
}

/* ---------------- CUSTOM COLUMNS TABLE ---------------- */

function CustomTable({ invoice, variant }: { invoice: Invoice; variant: "standard" | "spreadsheet" | "continental" | "compact" }) {
  const { c, label, font, accent } = useCommon(invoice);
  const cols = invoice.customColumns ?? [];
  const bordered = variant === "spreadsheet";
  const border = `1px solid ${withAlpha(font, 0.25)}`;
  const cell: CSSProperties = bordered
    ? { border, padding: "8px 10px", fontSize: 12 }
    : { padding: "12px", fontSize: 12 };
  const headBg =
    variant === "continental"
      ? label
      : variant === "spreadsheet"
        ? withAlpha(accent, 0.1)
        : withAlpha(accent, 0.08);
  const headColor = variant === "continental" ? invoice.meta.backgroundColor : label;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 20, fontSize: 12, color: font }}>
      <thead>
        <tr style={{ background: headBg, color: headColor }}>
          <th style={{ ...cell, textAlign: "left", fontWeight: 600 }}>Description</th>
          {cols.map((col) => (
            <th key={col.id} style={{ ...cell, textAlign: "center", fontWeight: 600 }}>
              {col.name}
            </th>
          ))}
          <th style={{ ...cell, textAlign: "right", fontWeight: 600 }}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {invoice.items.map((it) => {
          const g = computeLine(it, invoice.taxInclusive, invoice.customColumns).gross;
          return (
            <tr data-pdf-row key={it.id} style={bordered ? undefined : { borderBottom: `1px solid ${withAlpha(font, 0.1)}` }}>
              <td style={{ ...cell, textAlign: "left", color: accent, fontWeight: 600 }}>{it.description || "—"}</td>
              {cols.map((col) => {
                const raw = it.customValues?.[col.id];
                const display =
                  raw === undefined || raw === ""
                    ? "—"
                    : col.type === "number"
                      ? String(Number(raw) || 0)
                      : String(raw);
                return (
                  <td key={col.id} style={{ ...cell, textAlign: "center" }}>
                    {display}
                  </td>
                );
              })}
              <td style={{ ...cell, textAlign: "right", fontWeight: 700 }}>{formatCurrency(g, c)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
