import type { Invoice } from "@/types/invoice";
import { computeTotals, lineTotal } from "@/utils/calculations";
import { formatCurrency } from "@/utils/currencyFormatter";

export interface TemplateProps {
  invoice: Invoice;
}

const statusColor: Record<string, string> = {
  draft: "#6b7280",
  sent: "#0284c7",
  paid: "#059669",
  overdue: "#e11d48",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      style={{
        backgroundColor: `${statusColor[status] ?? "#6b7280"}20`,
        color: statusColor[status] ?? "#6b7280",
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: "0.7em",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
      }}
    >
      {status}
    </span>
  );
}

export function accentBackground(invoice: Invoice) {
  const { primaryColor, secondaryColor, accentStyle } = invoice.design;
  if (accentStyle === "gradient") return `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`;
  if (accentStyle === "outline") return "transparent";
  return primaryColor;
}

export function accentTextColor(invoice: Invoice) {
  return invoice.design.accentStyle === "outline" ? invoice.design.primaryColor : "#ffffff";
}

export function accentBorder(invoice: Invoice) {
  return invoice.design.accentStyle === "outline"
    ? `1px solid ${invoice.design.primaryColor}`
    : "none";
}

export function totalsFor(invoice: Invoice) {
  return computeTotals(invoice.items, invoice.shipping ?? 0);
}

export { lineTotal, formatCurrency };
