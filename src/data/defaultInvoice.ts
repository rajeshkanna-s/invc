import type { Invoice } from "@/types/invoice";
import { newId, newInvoiceNumber } from "@/utils/idGenerator";

export function createDefaultInvoice(): Invoice {
  const now = new Date();
  const due = new Date();
  due.setDate(now.getDate() + 14);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return {
    id: newId(),
    business: {
      name: "Acme Studio",
      address: "123 Market Street\nSan Francisco, CA 94103",
      email: "hello@acme.studio",
      phone: "+1 (555) 123-4567",
      website: "acme.studio",
      taxId: "US-12-3456789",
    },
    client: {
      name: "Jane Cooper",
      company: "Cooper & Co.",
      address: "800 Broadway\nNew York, NY 10003",
      email: "jane@cooperco.com",
      phone: "+1 (555) 987-6543",
    },
    meta: {
      invoiceNumber: newInvoiceNumber(),
      invoiceDate: iso(now),
      dueDate: iso(due),
      poNumber: "PO-2026-0142",
      currency: "USD",
      status: "draft",
    },
    items: [
      {
        id: newId(),
        description: "Brand identity design",
        quantity: 1,
        unitPrice: 2400,
        taxPercent: 8,
        discountPercent: 0,
      },
      {
        id: newId(),
        description: "Website landing page",
        quantity: 2,
        unitPrice: 850,
        taxPercent: 8,
        discountPercent: 10,
      },
      {
        id: newId(),
        description: "Social media templates (pack of 10)",
        quantity: 1,
        unitPrice: 600,
        taxPercent: 8,
        discountPercent: 0,
      },
    ],
    notes: "Thank you for your business. Please make payment by the due date.",
    terms: "Payment due within 14 days. Late payments incur a 1.5% monthly fee.",
    shipping: 0,
    design: {
      templateId: "modern",
      fontFamily: "Inter",
      primaryColor: "#4f46e5",
      secondaryColor: "#818cf8",
      textColor: "#111827",
      backgroundColor: "#ffffff",
      fontSizeScale: 1,
      accentStyle: "solid",
      logoPosition: "left",
    },
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
}
