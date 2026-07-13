import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { useInvoice, HISTORY_KEY } from "@/context/InvoiceContext";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import type { Invoice, LineItem } from "@/types/invoice";
import { createDefaultInvoice } from "@/data/defaultInvoice";
import { newId } from "@/utils/idGenerator";

const TEMPLATE_HEADERS = [
  "invoiceNumber",
  "issueDate",
  "dueDate",
  "clientName",
  "clientAddress",
  "currency",
  "discountPercent",
  "itemDescription",
  "quantity",
  "unitPrice",
  "tax1Percent",
  "tax2Percent",
  "taxEnabled",
];

const SAMPLE_ROWS = [
  ["INV-2026-000010", "2026-07-13", "2026-08-12", "ABC Corporation", "Mumbai, India", "INR", 0, "Website Development", 1, 25000, 9, 9, "yes"],
  ["INV-2026-000010", "", "", "", "", "", "", "SEO Optimization", 3, 4500, 9, 9, "yes"],
  ["INV-2026-000011", "2026-07-14", "2026-08-13", "XYZ Ltd", "Delhi, India", "INR", 5, "Consulting", 10, 3000, 18, 0, "yes"],
];

export function BulkUploadTab() {
  const { dispatch } = useInvoice();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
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
    const XLSX = await import("xlsx");
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" });

    // Group by invoiceNumber (rows with blank invoiceNumber attach to previous)
    const grouped = new Map<string, Record<string, unknown>[]>();
    let currentKey: string | null = null;
    for (const r of rows) {
      const key = String(r.invoiceNumber ?? "").trim();
      if (key) currentKey = key;
      if (!currentKey) continue;
      if (!grouped.has(currentKey)) grouped.set(currentKey, []);
      grouped.get(currentKey)!.push(r);
    }

    const invoices: Invoice[] = [];
    const now = new Date().toISOString();
    for (const [num, rs] of grouped) {
      const head = rs[0];
      const items: LineItem[] = rs
        .filter((r) => String(r.itemDescription ?? "").trim())
        .map((r) => ({
          id: newId(),
          description: String(r.itemDescription),
          quantity: Number(r.quantity) || 0,
          unitPrice: Number(r.unitPrice) || 0,
          tax1Percent: Number(r.tax1Percent) || 0,
          tax2Percent: Number(r.tax2Percent) || 0,
          taxEnabled: String(r.taxEnabled ?? "").toLowerCase().startsWith("y"),
        }));
      const base = createDefaultInvoice();
      invoices.push({
        ...base,
        id: newId(),
        client: {
          name: String(head.clientName || base.client.name),
          address: String(head.clientAddress || base.client.address),
        },
        meta: {
          ...base.meta,
          invoiceNumber: num,
          issueDate: String(head.issueDate || base.meta.issueDate),
          dueDate: String(head.dueDate || base.meta.dueDate),
          currency: String(head.currency || base.meta.currency),
          discountPercent: Number(head.discountPercent) || 0,
        },
        items,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Persist to history
    const existing = lsGet<Invoice[]>(HISTORY_KEY, []);
    lsSet(HISTORY_KEY, [...invoices, ...existing]);

    setCreated(invoices);
    setStatus(`Generated ${invoices.length} invoice${invoices.length === 1 ? "" : "s"}.`);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
          <FileSpreadsheet className="h-5 w-5 text-indigo-600" /> Bulk Invoice Generator
        </div>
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
