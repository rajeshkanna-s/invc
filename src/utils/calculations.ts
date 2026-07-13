import type { LineItem } from "@/types/invoice";

export const lineSubtotal = (i: LineItem) => i.quantity * i.unitPrice;
export const lineDiscount = (i: LineItem) => lineSubtotal(i) * (i.discountPercent / 100);
export const lineAfterDiscount = (i: LineItem) => lineSubtotal(i) - lineDiscount(i);
export const lineTax = (i: LineItem) => lineAfterDiscount(i) * (i.taxPercent / 100);
export const lineTotal = (i: LineItem) => lineAfterDiscount(i) + lineTax(i);

export interface Totals {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  grandTotal: number;
}

export const computeTotals = (items: LineItem[], shipping = 0): Totals => {
  const subtotal = items.reduce((s, i) => s + lineSubtotal(i), 0);
  const discount = items.reduce((s, i) => s + lineDiscount(i), 0);
  const tax = items.reduce((s, i) => s + lineTax(i), 0);
  const grandTotal = subtotal - discount + tax + shipping;
  return { subtotal, discount, tax, shipping, grandTotal };
};
