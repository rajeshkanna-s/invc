import { useInvoice } from "@/context/InvoiceContext";
import type { BusinessDetails } from "@/types/invoice";

export function BusinessDetailsForm() {
  const { invoice, dispatch } = useInvoice();
  const b = invoice.business;
  const patch = (p: Partial<BusinessDetails>) => dispatch({ type: "PATCH_BUSINESS", patch: p });

  const onLogo = (file: File | null) => {
    if (!file) return patch({ logoDataUrl: undefined });
    const reader = new FileReader();
    reader.onload = () => patch({ logoDataUrl: reader.result as string });
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed border-border bg-muted">
          {b.logoDataUrl ? (
            <img src={b.logoDataUrl} alt="Logo" className="h-full w-full object-contain" />
          ) : (
            <span className="text-[10px] text-muted-foreground">No logo</span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onLogo(e.target.files?.[0] ?? null)}
            className="text-xs"
          />
          {b.logoDataUrl && (
            <button
              type="button"
              onClick={() => patch({ logoDataUrl: undefined })}
              className="w-fit text-xs text-destructive hover:underline"
            >
              Remove logo
            </button>
          )}
        </div>
      </div>
      <Field label="Business name" value={b.name} onChange={(v) => patch({ name: v })} />
      <Field label="Email" type="email" value={b.email} onChange={(v) => patch({ email: v })} />
      <Field label="Phone" value={b.phone} onChange={(v) => patch({ phone: v })} />
      <Field label="Website" value={b.website ?? ""} onChange={(v) => patch({ website: v })} />
      <Field label="Tax ID / GSTIN" value={b.taxId ?? ""} onChange={(v) => patch({ taxId: v })} />
      <TextArea label="Address" value={b.address} onChange={(v) => patch({ address: v })} />
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
      />
    </label>
  );
}

export function NumField({
  label,
  value,
  onChange,
  min,
  step = "1",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
      />
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-md border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
      />
    </label>
  );
}
