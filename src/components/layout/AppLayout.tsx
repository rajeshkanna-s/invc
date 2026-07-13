import { useRef, useState, useEffect } from "react";
import { InvoiceProvider, useInvoice } from "@/context/InvoiceContext";
import { BusinessDetailsForm } from "@/components/editor/BusinessDetailsForm";
import { ClientDetailsForm } from "@/components/editor/ClientDetailsForm";
import { InvoiceMetaForm } from "@/components/editor/InvoiceMetaForm";
import { LineItemsForm } from "@/components/editor/LineItemsForm";
import { NotesTermsForm } from "@/components/editor/NotesTermsForm";
import { SignatureUpload } from "@/components/editor/SignatureUpload";
import { DesignPanel } from "@/components/editor/DesignPanel";
import { SavedInvoicesPanel } from "@/components/editor/SavedInvoicesPanel";
import { InvoicePreview } from "@/components/preview/InvoicePreview";
import { useExportPdf } from "@/hooks/useExportPdf";
import { Download, FilePlus2, Printer } from "lucide-react";

type Tab = "edit" | "preview";
type Section =
  | "business"
  | "client"
  | "meta"
  | "items"
  | "notes"
  | "signature"
  | "design"
  | "saved";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "business", label: "Your Business" },
  { id: "client", label: "Client" },
  { id: "meta", label: "Invoice Details" },
  { id: "items", label: "Line Items" },
  { id: "notes", label: "Notes & Terms" },
  { id: "signature", label: "Signature" },
  { id: "design", label: "Design" },
  { id: "saved", label: "Saved Invoices" },
];

export function AppLayout() {
  return (
    <InvoiceProvider>
      <Shell />
    </InvoiceProvider>
  );
}

function Shell() {
  const { invoice, dispatch } = useInvoice();
  const previewRef = useRef<HTMLDivElement>(null);
  const exportPdf = useExportPdf();
  const [tab, setTab] = useState<Tab>("edit");
  const [busy, setBusy] = useState(false);

  const onExport = async () => {
    if (!previewRef.current) return;
    setBusy(true);
    try {
      await exportPdf(previewRef.current, `${invoice.meta.invoiceNumber || "invoice"}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  const onPrint = () => window.print();
  const onNew = () => {
    if (!confirm("Start a new invoice? Unsaved changes will be lost.")) return;
    dispatch({ type: "RESET" });
  };

  // Cmd/Ctrl+S saves current invoice into the saved list
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        // Trigger save via custom event picked up by SavedInvoicesPanel
        window.dispatchEvent(new CustomEvent("invoice:save"));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-border bg-background/95 px-4 py-2 backdrop-blur print:hidden">
        <div className="mr-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <FilePlus2 className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold leading-none">Invoice Studio</div>
            <div className="text-[10px] text-muted-foreground">Client-side invoice generator</div>
          </div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            onClick={onNew}
            className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            New
          </button>
          <button
            onClick={onPrint}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
          <button
            onClick={onExport}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" /> {busy ? "Exporting…" : "Export PDF"}
          </button>
        </div>
        <div className="flex w-full gap-1 md:hidden">
          {(["edit", "preview"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium capitalize ${
                tab === t ? "bg-primary text-primary-foreground" : "bg-muted"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <EditorPane visible={tab === "edit"} />
        <PreviewPane visible={tab === "preview"} previewRef={previewRef} />
      </div>
    </div>
  );
}

function EditorPane({ visible }: { visible: boolean }) {
  return (
    <aside
      className={`w-full shrink-0 border-r border-border bg-background md:sticky md:top-[57px] md:h-[calc(100vh-57px)] md:w-[45%] md:overflow-y-auto md:block print:hidden ${
        visible ? "block" : "hidden md:block"
      }`}
    >
      <div className="space-y-4 p-4">
        {SECTIONS.map((s) => (
          <Section key={s.id} id={s.id} title={s.label} />
        ))}
      </div>
    </aside>
  );
}

function Section({ id, title }: { id: Section; title: string }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-lg border border-border bg-card shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted-foreground">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="border-t border-border px-4 py-3">
          <SectionBody id={id} />
        </div>
      )}
    </section>
  );
}

function SectionBody({ id }: { id: Section }) {
  switch (id) {
    case "business":
      return <BusinessDetailsForm />;
    case "client":
      return <ClientDetailsForm />;
    case "meta":
      return <InvoiceMetaForm />;
    case "items":
      return <LineItemsForm />;
    case "notes":
      return <NotesTermsForm />;
    case "signature":
      return <SignatureUpload />;
    case "design":
      return <DesignPanel />;
    case "saved":
      return <SavedInvoicesPanel />;
  }
}

function PreviewPane({
  visible,
  previewRef,
}: {
  visible: boolean;
  previewRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <main
      className={`flex-1 overflow-x-auto bg-muted/40 p-4 md:p-8 print:p-0 ${
        visible ? "block" : "hidden md:block"
      }`}
    >
      <div className="mx-auto" style={{ width: 794 }}>
        <InvoicePreview ref={previewRef} />
      </div>
    </main>
  );
}
