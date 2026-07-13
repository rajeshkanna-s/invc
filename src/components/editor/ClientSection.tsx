import { useInvoice } from "@/context/InvoiceContext";
import { Card, Field, TextArea } from "./inputs";

export function ClientSection() {
  const { invoice, dispatch } = useInvoice();
  const c = invoice.client;
  return (
    <Card title="Client Information">
      <div className="space-y-4">
        <Field label="Client Name" value={c.name} onChange={(v) => dispatch({ type: "PATCH_CLIENT", patch: { name: v } })} />
        <TextArea label="Client Address" value={c.address} rows={4} onChange={(v) => dispatch({ type: "PATCH_CLIENT", patch: { address: v } })} />
      </div>
    </Card>
  );
}
