import { useState } from "react";
import { Check, Save } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { Card, Field, TextArea } from "./inputs";
import { lsSet } from "@/hooks/useLocalStorage";
import { SAVED_CLIENT_KEY } from "@/utils/savedProfileKeys";

export function ClientSection() {
  const { invoice, dispatch } = useInvoice();
  const [saved, setSaved] = useState(false);
  const c = invoice.client;

  const onSave = () => {
    lsSet(SAVED_CLIENT_KEY, c);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <Card
      title="Client Information"
      right={
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saved ? "Saved" : "Save"}
        </button>
      }
    >
      <div className="space-y-4">
        <Field label="Client Name" value={c.name} onChange={(v) => dispatch({ type: "PATCH_CLIENT", patch: { name: v } })} />
        <TextArea label="Client Address" value={c.address} rows={4} onChange={(v) => dispatch({ type: "PATCH_CLIENT", patch: { address: v } })} />
      </div>
    </Card>
  );
}
