import { useState } from "react";
import { Check, Save } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { Card, TextArea } from "./inputs";
import { lsSet } from "@/hooks/useLocalStorage";
import { SAVED_NOTES_KEY } from "@/utils/savedProfileKeys";

export function NotesSection() {
  const { invoice, dispatch } = useInvoice();
  const [saved, setSaved] = useState(false);

  const onSave = () => {
    lsSet(SAVED_NOTES_KEY, invoice.notes);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <Card
      title="Additional Notes"
      right={
        <button
          type="button"
          onClick={onSave}
          title="Save these notes as default for new invoices"
          className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saved ? "Saved" : "Save as default"}
        </button>
      }
    >
      <TextArea
        label=""
        value={invoice.notes}
        onChange={(v) => dispatch({ type: "PATCH", patch: { notes: v } })}
        rows={4}
        maxLength={500}
      />
    </Card>
  );
}
