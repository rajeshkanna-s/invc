import { v4 as uuidv4 } from "uuid";
export const newId = () => uuidv4();
export const newInvoiceNumber = (prefix = "INV") => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  const p = (prefix || "INV").trim() || "INV";
  return `${p}-${yyyy}${mm}${dd}-${hh}${mi}${ss}`;
};

export function newSequentialInvoiceNumber(prefix = "INV", suffix = "", counter: number): { number: string; next: number } {
  const p = (prefix || "INV").trim() || "INV";
  const s = (suffix || "").trim();
  const pad = Math.max(3, String(counter).length);
  const num = `${p}-${String(counter).padStart(pad, "0")}${s ? `-${s}` : ""}`;
  return { number: num, next: counter + 1 };
}

