import { Check, Palette } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { TEMPLATES } from "@/utils/templates";

export function TemplatesRow() {
  const { invoice, dispatch } = useInvoice();
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <Palette className="h-4 w-4 text-indigo-600" />
        <span className="text-sm font-semibold text-slate-800">Templates</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((t) => {
          const active = invoice.templateId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => dispatch({ type: "SET_TEMPLATE", templateId: t.id, primaryColor: t.color })}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                active
                  ? "border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {active ? (
                <Check className="h-3.5 w-3.5" style={{ color: t.color }} />
              ) : (
                <span className="h-3 w-3 rounded-full" style={{ background: t.color }} />
              )}
              {t.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
