import { useRef, useState } from "react";
import { Download, FileText, History, Package, Printer, Save, Upload } from "lucide-react";
import { HISTORY_KEY, InvoiceProvider, useInvoice } from "@/context/InvoiceContext";
import { EditorTab } from "@/components/editor/EditorTab";
import { BulkUploadTab } from "@/components/editor/BulkUploadTab";
import { HistoryTab, useHistoryCount } from "@/components/editor/HistoryTab";
import { SavedItemsTab, useSavedItemsCount } from "@/components/editor/SavedItemsTab";
import { InvoicePreview } from "@/components/preview/InvoicePreview";
import { useExportPdf } from "@/hooks/useExportPdf";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import type { Invoice } from "@/types/invoice";

type Tab = "editor" | "bulk" | "history" | "items";

export function AppLayout() {
  return (
    <InvoiceProvider>
      <Shell />
    </InvoiceProvider>
  );
}

function Shell() {
  const { invoice } = useInvoice();
  const previewRef = useRef<HTMLDivElement>(null);
  const exportPdf = useExportPdf();
  const [tab, setTab] = useState<Tab>("editor");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const historyCount = useHistoryCount();
  const savedItemsCount = useSavedItemsCount();

  const saveToHistory = () => {
    const list = lsGet<Invoice[]>(HISTORY_KEY, []);
    const idx = list.findIndex((i) => i.id === invoice.id);
    const stored: Invoice = { ...invoice, updatedAt: new Date().toISOString() };
    const next = [...list];
    if (idx >= 0) next[idx] = stored;
    else next.unshift(stored);
    lsSet(HISTORY_KEY, next);
    window.dispatchEvent(new Event("invoice-history-changed"));
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const onExport = async () => {
    if (!previewRef.current) return;
    setBusy(true);
    try {
      await exportPdf(previewRef.current, `${invoice.meta.invoiceNumber || "invoice"}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-bold leading-tight">Professional Invoice Generator</div>
              <div className="text-xs text-slate-500">Create, manage &amp; bulk-generate invoices</div>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={saveToHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Save className="h-4 w-4" /> {saved ? "Saved ✓" : "Save"}
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" /> Print
            </button>
            <button
              onClick={onExport}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Download className="h-4 w-4" /> {busy ? "Exporting…" : "Export PDF"}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mx-auto max-w-[1600px] px-4 lg:px-8 pb-3">
          <div className="flex flex-wrap gap-1">
            <TabBtn active={tab === "editor"} onClick={() => setTab("editor")} icon={<FileText className="h-4 w-4" />} label="Editor" />
            <TabBtn active={tab === "bulk"} onClick={() => setTab("bulk")} icon={<Upload className="h-4 w-4" />} label="Bulk Upload" />
            <TabBtn
              active={tab === "items"}
              onClick={() => setTab("items")}
              icon={<Package className="h-4 w-4" />}
              label="Items"
              badge={savedItemsCount}
            />
            <TabBtn
              active={tab === "history"}
              onClick={() => setTab("history")}
              icon={<History className="h-4 w-4" />}
              label="History"
              badge={historyCount}
            />
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto grid w-full max-w-[1800px] gap-6 px-4 py-6 pl-4 lg:pl-16 xl:pl-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,900px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,940px)]">
        <div className="min-w-0">
          {tab === "editor" && <EditorTab />}
          {tab === "bulk" && <BulkUploadTab />}
          {tab === "history" && <HistoryTab onOpen={() => setTab("editor")} />}
          {tab === "items" && <SavedItemsTab />}
        </div>

        <div className="min-w-0 lg:sticky lg:top-[132px] lg:h-[calc(100vh-152px)] lg:overflow-y-auto print:h-auto print:overflow-visible">
          <div className="mx-auto w-full max-w-[900px]">
            <InvoicePreview ref={previewRef} />
          </div>
        </div>
      </div>

    </div>
  );
}

function TabBtn({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
        active ? "bg-indigo-600 text-white shadow" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {icon}
      {label}
      {badge && badge > 0 ? (
        <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-700"}`}>
          {badge}
        </span>
      ) : null}
    </button>
  );
}
