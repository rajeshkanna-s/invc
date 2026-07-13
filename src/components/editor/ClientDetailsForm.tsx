import { useInvoice } from "@/context/InvoiceContext";
import type { ClientDetails } from "@/types/invoice";
import { Field, TextArea } from "./BusinessDetailsForm";

export function ClientDetailsForm() {
  const { invoice, dispatch } = useInvoice();
  const c = invoice.client;
  const patch = (p: Partial<ClientDetails>) => dispatch({ type: "PATCH_CLIENT", patch: p });

  return (
    <div className="space-y-3">
      <Field label="Client name" value={c.name} onChange={(v) => patch({ name: v })} />
      <Field label="Company" value={c.company ?? ""} onChange={(v) => patch({ company: v })} />
      <Field label="Email" type="email" value={c.email} onChange={(v) => patch({ email: v })} />
      <Field label="Phone" value={c.phone ?? ""} onChange={(v) => patch({ phone: v })} />
      <TextArea label="Address" value={c.address} onChange={(v) => patch({ address: v })} />
    </div>
  );
}
