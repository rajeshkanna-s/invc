import type { DateFormat } from "@/types/invoice";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatDate(iso: string, fmt: DateFormat): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (isNaN(dt.getTime())) return iso;
  const dd = String(d).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  switch (fmt) {
    case "long":
      return `${MONTHS[m - 1]} ${d}, ${y}`;
    case "us":
      return `${mm}/${dd}/${y}`;
    case "iso":
      return `${y}-${mm}-${dd}`;
    case "short":
    default:
      return `${dd}-${mm}-${y}`;
  }
}

export const DATE_FORMAT_OPTIONS: { value: DateFormat; label: string }[] = [
  { value: "long", label: "Long (Month DD, YYYY)" },
  { value: "short", label: "Short (DD-MM-YYYY)" },
  { value: "us", label: "US (MM/DD/YYYY)" },
  { value: "iso", label: "ISO (YYYY-MM-DD)" },
];
