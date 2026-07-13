import { forwardRef } from "react";
import { useInvoice } from "@/context/InvoiceContext";
import { ClassicTemplate } from "./templates/ClassicTemplate";
import { ModernTemplate } from "./templates/ModernTemplate";
import { MinimalTemplate } from "./templates/MinimalTemplate";
import { BoldTemplate } from "./templates/BoldTemplate";

export const InvoicePreview = forwardRef<HTMLDivElement>(function InvoicePreview(_, ref) {
  const { invoice } = useInvoice();
  const d = invoice.design;

  const Template =
    d.templateId === "classic"
      ? ClassicTemplate
      : d.templateId === "minimal"
        ? MinimalTemplate
        : d.templateId === "bold"
          ? BoldTemplate
          : ModernTemplate;

  return (
    <div
      ref={ref}
      id="invoice-print-root"
      style={{
        width: 794, // A4 at 96dpi
        minHeight: 1123,
        margin: "0 auto",
        background: d.backgroundColor,
        color: d.textColor,
        fontFamily: `"${d.fontFamily}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
        fontSize: `${16 * d.fontSizeScale}px`,
        boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
        transition: "background 0.2s ease, color 0.2s ease",
      }}
    >
      <Template invoice={invoice} />
    </div>
  );
});
