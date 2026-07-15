import type { Invoice } from "@/types/invoice";
import { newId } from "@/utils/idGenerator";

// Deterministic base defaults (SSR-safe). Timestamps/invoice number are set on client mount.
export function createDefaultInvoice(): Invoice {
  return {
    id: newId(),
    templateId: "modern-blue",
    business: {
      name: "ZEZHA TECHNOLOGY",
      address: "CHENNAI",
    },
    client: {
      name: "ABC Corporation",
      address: "456 Client Avenue\nFloor 5\nMumbai, Maharashtra 400001\nIndia",
    },
    meta: {
      invoiceNumber: "INV-2026-000001",
      invoiceNumberPrefix: "INV",
      invoiceNumberSuffix: "",
      invoiceNumberCounter: 1,
      status: "draft",
      issueDate: "2026-07-13",
      dueDate: "2026-08-12",
      dateFormat: "long",
      currency: "INR",
      discountPercent: 5,
      primaryColor: "#3b82f6",
      fontFamily: "Arial",
      templateStyle: "standard",
      backgroundColor: "#ffffff",
      labelColor: "#0f172a",
      fontColor: "#0f172a",
      showDueDate: true,
      taxColumns: "both",
      tax1Label: "SGST",
      tax2Label: "CGST",
      showFooter: true,
      footerText: "Thank you for your business!",
    },
    items: [
      { id: newId(), description: "Website Development", quantity: 1, unitPrice: 25000, tax1Percent: 9, tax2Percent: 9, taxEnabled: true },
      { id: newId(), description: "SEO Optimization", quantity: 3, unitPrice: 4500, tax1Percent: 9, tax2Percent: 9, taxEnabled: true },
      { id: newId(), description: "Monthly Maintenance", quantity: 6, unitPrice: 2000, tax1Percent: 5, tax2Percent: 0, taxEnabled: true },
      { id: newId(), description: "Logo Design", quantity: 1, unitPrice: 7500, tax1Percent: 0, tax2Percent: 0, taxEnabled: false },
    ],
    notes: "Payment due within 30 days.\nLate payment fee of 1.5% per month applies.\nThank you for your business!",
    taxInclusive: false,
    createdAt: "2026-07-13T00:00:00.000Z",
    updatedAt: "2026-07-13T00:00:00.000Z",
  };
}
