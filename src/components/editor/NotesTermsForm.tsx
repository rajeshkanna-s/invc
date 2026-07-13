import { useInvoice } from "@/context/InvoiceContext";
import { TextArea } from "./BusinessDetailsForm";

export function NotesTermsForm() {
  const { invoice, dispatch } = useInvoice();
  return (
    <div className="space-y-3">
      <TextArea
        label="Notes to client"
        value={invoice.notes ?? ""}
        onChange={(v) => dispatch({ type: "PATCH", patch: { notes: v } })}
      />
      <TextArea
        label="Terms & Conditions"
        value={invoice.terms ?? ""}
        onChange={(v) => dispatch({ type: "PATCH", patch: { terms: v } })}
      />
    </div>
  );
}
