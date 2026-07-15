import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { useInvoice, HISTORY_KEY } from "@/context/InvoiceContext";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import type { Invoice, LineItem } from "@/types/invoice";
import { createDefaultInvoice } from "@/data/defaultInvoice";
import { newId } from "@/utils/idGenerator";

const MAX_ITEMS = 10;

const BASE_HEADERS = [
  "businessName",
  "businessAddress",
  "clientName",
  "clientAddress",
  "invoiceNumber",
  "issueDate",
  "dueDate",
  "currency",
  "discount",
  "notes",
];

const ITEM_HEADERS = Array.from({ length: MAX_ITEMS }, (_, i) => {
  const n = i + 1;
  return [`item${n}_name`, `item${n}_qty`, `item${n}_price`, `item${n}_tax1`, `item${n}_tax2`];
}).flat();

const TEMPLATE_HEADERS = [...BASE_HEADERS, ...ITEM_HEADERS];

function buildRow(
  base: (string | number)[],
  items: (string | number)[][]
): (string | number)[] {
  const flat: (string | number)[] = [];
  items.slice(0, MAX_ITEMS).forEach((it) => flat.push(...it));
  const padCount = MAX_ITEMS * 5 - flat.length;
  return [...base, ...flat, ...Array(padCount).fill("")];
}

const SAMPLE_ROWS: (string | number)[][] = [
  buildRow(
    ["ZEZHA TECHNOLOGY", "123 Business Street\nChennai, TN 600001\nIndia", "ABC Corporation", "456 Client Ave, Floor 5\nChennai, TN 600001", "", "2024-01-15", "2024-02-15", "INR", 5, "Payment due within 30 days. Late fee 1.5%/month."],
    [["Website Development", 1, 25000, 9, 9], ["SEO Optimization", 3, 5000, 9, 9], ["Logo Design", 1, 7500, 0, 0]]
  ),
  buildRow(
    ["My Other Company", "789 Business Park\nMumbai 400001\nIndia", "XYZ Pvt Ltd", "12 Marine Drive\nMumbai 400020", "", "2024-01-20", "2024-02-20", "INR", 0, "Thank you for your business!"],
    [["App Development", 1, 80000, 9, 9], ["UI/UX Design", 1, 20000, 9, 9], ["Monthly Hosting", 6, 2000, 9, 9], ["Domain Registration", 1, 1500, 0, 0]]
  ),
  buildRow(
    ["Bright Studio", "22 Anna Salai\nChennai 600002", "Nova Retail Pvt Ltd", "9 MG Road\nBengaluru 560001", "", "2024-02-01", "2024-03-02", "INR", 10, "50% advance, 50% on delivery."],
    [["Brand Identity Package", 1, 45000, 9, 9], ["Business Cards (500 pcs)", 2, 1200, 6, 6], ["Brochure Design", 3, 3500, 9, 9]]
  ),
  buildRow(
    ["CloudOps Solutions", "Tower B, Cyber City\nGurugram 122002", "FinPeak Capital", "18 Nariman Point\nMumbai 400021", "", "2024-02-05", "2024-03-06", "INR", 0, "Net 30. Wire transfer preferred."],
    [["AWS Migration", 1, 150000, 9, 9], ["Monthly Cloud Retainer", 3, 25000, 9, 9], ["Security Audit", 1, 40000, 9, 9]]
  ),
  buildRow(
    ["Pixel & Print", "5 Church Street\nBengaluru 560001", "Green Cafe LLP", "77 Indiranagar\nBengaluru 560038", "", "2024-02-10", "2024-03-11", "INR", 5, "Late fee 2%/month after due date."],
    [["Menu Redesign", 1, 12000, 9, 9], ["Menu Cards (200 pcs)", 4, 800, 6, 6], ["Signage Print", 2, 4500, 9, 9], ["Delivery Charges", 1, 500, 0, 0]]
  ),
  buildRow(
    ["Nova Legal Advisors", "Level 4, Prestige House\nChennai 600006", "Sunrise Exports", "Plot 33, SIPCOT\nHosur 635126", "", "2024-02-14", "2024-03-15", "INR", 0, "Retainer applies to next quarter."],
    [["Contract Drafting", 5, 6000, 9, 9], ["Legal Consultation (hrs)", 8, 2500, 9, 9]]
  ),
  buildRow(
    ["Trailhead Marketing", "12 Residency Road\nBengaluru 560025", "UrbanFit Gyms", "88 Koramangala\nBengaluru 560095", "", "2024-02-18", "2024-03-19", "INR", 7, "Monthly retainer invoice."],
    [["Social Media Management", 1, 35000, 9, 9], ["Content Production", 8, 2500, 9, 9], ["Paid Ads Setup", 1, 15000, 9, 9], ["Analytics Report", 1, 5000, 9, 9]]
  ),
  buildRow(
    ["MetaForge Labs", "Ground Floor, IT Park\nCoimbatore 641014", "EduSpark Academy", "45 Race Course Rd\nCoimbatore 641018", "", "2024-02-22", "2024-03-23", "INR", 0, "Includes 2 rounds of revisions."],
    [["LMS Platform Build", 1, 220000, 9, 9], ["Mobile App (iOS+Android)", 1, 180000, 9, 9], ["Quarterly Support", 3, 15000, 9, 9]]
  ),
  buildRow(
    ["Coastal Interiors", "9 Beach Road\nPondicherry 605001", "Harbor Boutique Hotel", "22 Rock Beach\nPondicherry 605001", "", "2024-02-26", "2024-03-27", "INR", 12, "50% advance to start work."],
    [["Lobby Redesign", 1, 320000, 9, 9], ["Custom Furniture (units)", 6, 18000, 9, 9], ["Lighting Package", 1, 45000, 9, 9], ["Site Supervision (days)", 10, 2500, 0, 0]]
  ),
  buildRow(
    ["ZenBooks Consulting", "Suite 210, Ashok Nagar\nChennai 600083", "Riverside Traders", "3 Old Mahabalipuram Rd\nChennai 600097", "", "2024-03-01", "2024-03-31", "INR", 0, "GST invoice. TDS as applicable."],
    [["Bookkeeping (monthly)", 3, 8000, 9, 9], ["GST Filing", 3, 3500, 9, 9], ["Annual Audit Prep", 1, 25000, 9, 9], ["Advisory Session (hrs)", 4, 2000, 9, 9]]
  ),
];

function s(v: unknown): string {
  return v === undefined || v === null ? "" : String(v).trim();
}
function n(v: unknown): number {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}

function autoInvoiceNumber(seq: number): string {
  const y = new Date().getFullYear();
  return `INV-${y}-${String(Date.now()).slice(-5)}${seq.toString().padStart(2, "0")}`;
}

export function BulkUploadTab() {
  const { dispatch } = useInvoice();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Invoice[]>([]);

  const downloadTemplate = async () => {
    const XLSX = await import("xlsx");
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, ...SAMPLE_ROWS]);
    XLSX.utils.book_append_sheet(wb, ws, "Invoices");
    XLSX.writeFile(wb, "invoice-template.xlsx");
  };

  const onFile = async (file: File | null) => {
    if (!file) return;
    setStatus("Parsing…");
    setError(null);
    try {
      const XLSX = await import("xlsx");
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" });

      const invoices: Invoice[] = [];
      const now = new Date().toISOString();

      rows.forEach((r, idx) => {
        // Skip fully-empty rows
        const hasAny = Object.values(r).some((v) => s(v) !== "");
        if (!hasAny) return;

        const items: LineItem[] = [];
        for (let i = 1; i <= MAX_ITEMS; i++) {
          const name = s(r[`item${i}_name`]);
          if (!name) continue;
          const t1 = n(r[`item${i}_tax1`]);
          const t2 = n(r[`item${i}_tax2`]);
          items.push({
            id: newId(),
            description: name,
            quantity: n(r[`item${i}_qty`]) || 1,
            unitPrice: n(r[`item${i}_price`]),
            tax1Percent: t1,
            tax2Percent: t2,
            taxEnabled: t1 > 0 || t2 > 0,
          });
        }
        if (items.length === 0) return;

        const base = createDefaultInvoice();
        const invNum = s(r.invoiceNumber) || autoInvoiceNumber(idx + 1);
        invoices.push({
          ...base,
          id: newId(),
          business: {
            ...base.business,
            name: s(r.businessName) || base.business.name,
            address: s(r.businessAddress) || base.business.address,
          },
          client: {
            name: s(r.clientName) || base.client.name,
            address: s(r.clientAddress) || base.client.address,
          },
          meta: {
            ...base.meta,
            invoiceNumber: invNum,
            issueDate: s(r.issueDate) || base.meta.issueDate,
            dueDate: s(r.dueDate) || base.meta.dueDate,
            currency: s(r.currency) || base.meta.currency,
            discountPercent: n(r.discount),
          },
          items,
          notes: s(r.notes) || base.notes,
          createdAt: now,
          updatedAt: now,
        });
      });

      if (invoices.length === 0) {
        setStatus(null);
        setError("No valid rows found. Make sure each row has at least item1_name filled in.");
        return;
      }

      const existing = lsGet<Invoice[]>(HISTORY_KEY, []);
      lsSet(HISTORY_KEY, [...invoices, ...existing]);

      setCreated(invoices);
      setStatus(`Generated ${invoices.length} invoice${invoices.length === 1 ? "" : "s"} and saved to History.`);
    } catch (e) {
      setStatus(null);
      setError(e instanceof Error ? e.message : "Failed to parse file.");
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
          <FileSpreadsheet className="h-5 w-5 text-indigo-600" /> Bulk Invoice Generator
        </div>
        <p className="mt-1 text-xs text-slate-500">
          One invoice per row. Up to {MAX_ITEMS} line items using columns item1_name…item{MAX_ITEMS}_tax2.
        </p>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
          <div>
            <div className="text-sm font-semibold text-slate-900">Step 1 — Download the template</div>
            <div className="text-xs text-indigo-700">Fill it with your invoices, then upload below</div>
          </div>
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
          >
            <Download className="h-4 w-4" /> Template
          </button>
        </div>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-4 py-10 text-slate-500 hover:border-indigo-400 hover:bg-indigo-50/40"
        >
          <Upload className="h-8 w-8" />
          <div className="text-base font-medium text-slate-900">Drop your Excel file here</div>
          <div className="text-xs">or click to browse · .xlsx / .xls only</div>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
        </button>

        {status && <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{status}</div>}
        {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

        {created.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
            <div className="mb-2 font-semibold">Generated invoices</div>
            <ul className="space-y-1">
              {created.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between">
                  <span>
                    <b>{inv.meta.invoiceNumber}</b> · {inv.client.name} · {inv.items.length} item(s)
                  </span>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "REPLACE", invoice: inv })}
                    className="rounded bg-indigo-600 px-2 py-0.5 text-xs text-white hover:bg-indigo-700"
                  >
                    Open in Editor
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
