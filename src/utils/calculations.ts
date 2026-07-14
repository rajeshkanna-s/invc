import type { Invoice, LineItem } from "@/types/invoice";

export interface LineComputed {
  base: number; // qty * unitPrice
  net: number; // pre-tax portion
  tax: number; // tax value
  gross: number; // net + tax
}

export function computeLine(item: LineItem, taxInclusive: boolean): LineComputed {
  const base = (item.quantity || 0) * (item.unitPrice || 0);
  const rate = item.taxEnabled ? ((item.tax1Percent || 0) + (item.tax2Percent || 0)) / 100 : 0;
  if (!item.taxEnabled) return { base, net: base, tax: 0, gross: base };
  if (taxInclusive) {
    const net = base / (1 + rate);
    const tax = base - net;
    return { base, net, tax, gross: base };
  }
  const net = base;
  const tax = net * rate;
  return { base, net, tax, gross: net + tax };
}

export interface Totals {
  subtotal: number;
  tax: number;
  discount: number;
  grandTotal: number;
  advancePaid: number;
  amountDue: number;
}

export function computeTotals(invoice: Invoice): Totals {
  const noTax = (invoice.meta.taxColumns ?? "both") === "none";
  let subtotal = 0;
  let tax = 0;
  for (const it of invoice.items) {
    const c = computeLine(it, invoice.taxInclusive);
    subtotal += c.net;
    if (!noTax) tax += c.tax;
  }
  const discount = subtotal * ((invoice.meta.discountPercent || 0) / 100);
  const grandTotal = subtotal + tax - discount;
  const advancePaid = Math.max(0, invoice.payment?.advancePaid || 0);
  const amountDue = Math.max(0, grandTotal - advancePaid);
  return { subtotal, tax, discount, grandTotal, advancePaid, amountDue };
}
