import { useRef } from "react";
import { useInvoice } from "@/context/InvoiceContext";
import { Card, Field, TextArea } from "./inputs";

export function BusinessSection() {
  const { invoice, dispatch } = useInvoice();
  const fileRef = useRef<HTMLInputElement>(null);
  const b = invoice.business;

  const onLogo = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => dispatch({ type: "PATCH_BUSINESS", patch: { logoDataUrl: reader.result as string } });
    reader.readAsDataURL(file);
  };

  return (
    <Card title="Business Information">
      <div className="space-y-4">
        <Field label="Business Name" value={b.name} onChange={(v) => dispatch({ type: "PATCH_BUSINESS", patch: { name: v } })} />
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Company Logo</span>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
            >
              Choose File
            </button>
            {b.logoDataUrl ? (
              <div className="flex items-center gap-2">
                <img src={b.logoDataUrl} alt="" className="h-8 w-8 rounded object-contain" />
                <button
                  type="button"
                  onClick={() => dispatch({ type: "PATCH_BUSINESS", patch: { logoDataUrl: undefined } })}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-500">No file chosen</span>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onLogo(e.target.files?.[0] ?? null)}
            />
          </div>
        </div>
        <TextArea label="Business Address" value={b.address} onChange={(v) => dispatch({ type: "PATCH_BUSINESS", patch: { address: v } })} rows={3} />
      </div>
    </Card>
  );
}
