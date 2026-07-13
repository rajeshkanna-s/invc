import { useInvoice } from "@/context/InvoiceContext";
import { Card, TextArea } from "./inputs";

export function NotesSection() {
  const { invoice, dispatch } = useInvoice();
  return (
    <Card title="Additional Notes">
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
