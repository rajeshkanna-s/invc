import { Check, Palette, Layout, Type } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import type { FontScale } from "@/types/invoice";
import { TEMPLATES } from "@/utils/templates";
import type { TemplateStyle } from "@/types/invoice";

interface StyleOpt {
  id: TemplateStyle;
  name: string;
}
const STYLE_OPTS: StyleOpt[] = [
  { id: "standard", name: "STANDARD" },
  { id: "spreadsheet", name: "SPREADSHEET" },
  { id: "continental", name: "CONTINENTAL" },
  { id: "compact", name: "COMPACT" },
];

function Thumb({ style, active }: { style: TemplateStyle; active: boolean }) {
  // Miniature visual per template
  const base = "h-16 w-full rounded-md bg-white p-1.5 flex flex-col gap-1";
  const bar = "h-1 rounded-sm bg-slate-200";
  const row = "h-1 rounded-sm bg-slate-100";
  const badge = "text-[6px] font-bold text-slate-400";
  if (style === "standard") {
    return (
      <div className={base}>
        <div className="flex justify-between">
          <div className="h-2 w-4 rounded-sm bg-indigo-200" />
          <span className={badge}>INV</span>
        </div>
        <div className={bar} />
        <div className={row} />
        <div className={row} />
        <div className={row} />
      </div>
    );
  }
  if (style === "spreadsheet") {
    return (
      <div className={base}>
        <div className="flex justify-between">
          <div className="h-2 w-4 rounded-sm bg-indigo-200" />
          <span className={badge}>INV</span>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-[2px] border border-slate-200">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="bg-slate-50" />
          ))}
        </div>
      </div>
    );
  }
  if (style === "continental") {
    return (
      <div className={base}>
        <div className="flex justify-between">
          <div className="h-1.5 w-6 rounded-sm bg-slate-300" />
          <div className="h-2 w-2 rounded-sm bg-indigo-200" />
        </div>
        <div className="h-2 rounded-sm bg-slate-800" />
        <div className={row} />
        <div className={row} />
      </div>
    );
  }
  // compact
  return (
    <div className={base}>
      <div className="flex items-center justify-between">
        <div className="h-3 w-3 rounded-sm bg-indigo-200" />
        <span className={badge}>INV</span>
      </div>
      <div className={row} />
      <div className={bar} />
      <div className={row} />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="relative inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1">
        <span
          className="h-5 w-5 rounded-sm border border-slate-200"
          style={{ background: value }}
        />
        <span className="text-xs text-slate-400">▾</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={label}
        />
      </span>
    </label>
  );
}

export function TemplatesRow() {
  const { invoice, dispatch } = useInvoice();
  const m = invoice.meta;
  const style = m.templateStyle;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Invoice Template picker */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Layout className="h-4 w-4 text-indigo-600" />
          <span className="text-sm font-semibold text-slate-800">Invoice Template</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STYLE_OPTS.map((opt) => {
            const active = style === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => dispatch({ type: "PATCH_META", patch: { templateStyle: opt.id } })}
                className={`relative rounded-lg border p-2 text-left transition ${
                  active
                    ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-200"
                    : "border-slate-200 bg-slate-50 hover:border-slate-300"
                }`}
              >
                {active && (
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-indigo-600 p-0.5 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
                <Thumb style={opt.id} active={active} />
                <div
                  className={`mt-2 text-center text-[10px] font-semibold tracking-wider ${
                    active ? "text-indigo-700" : "text-slate-500"
                  }`}
                >
                  {opt.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent color presets (kept from existing) */}
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Palette className="h-4 w-4 text-indigo-600" />
          <span className="text-sm font-semibold text-slate-800">Accent Color</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => {
            const active = invoice.templateId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  dispatch({ type: "SET_TEMPLATE", templateId: t.id, primaryColor: t.color })
                }
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                  active
                    ? "border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className="h-3 w-3 rounded-full" style={{ background: t.color }} />
                {t.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Invoice Colors */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-800">Invoice Colors</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ColorField
            label="Background"
            value={m.backgroundColor}
            onChange={(v) => dispatch({ type: "PATCH_META", patch: { backgroundColor: v } })}
          />
          <ColorField
            label="Label"
            value={m.labelColor}
            onChange={(v) => dispatch({ type: "PATCH_META", patch: { labelColor: v } })}
          />
          <ColorField
            label="Font"
            value={m.fontColor}
            onChange={(v) => dispatch({ type: "PATCH_META", patch: { fontColor: v } })}
          />
        </div>
        <button
          type="button"
          onClick={() =>
            dispatch({
              type: "PATCH_META",
              patch: { backgroundColor: "#ffffff", labelColor: "#0f172a", fontColor: "#0f172a" },
            })
          }
          className="mt-2 text-xs text-indigo-600 hover:underline"
        >
          Reset colors
        </button>
      </div>

      {/* Font Size scale */}
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Type className="h-4 w-4 text-indigo-600" />
          <span className="text-sm font-semibold text-slate-800">Font Size</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {([
            { id: "small", label: "Small", cls: "text-[10px]" },
            { id: "medium", label: "Medium", cls: "text-[12px]" },
            { id: "big", label: "Big", cls: "text-[14px]" },
            { id: "moreBig", label: "More Big", cls: "text-[16px]" },
          ] as { id: FontScale; label: string; cls: string }[]).map((opt) => {
            const active = (m.fontScale ?? "medium") === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => dispatch({ type: "PATCH_META", patch: { fontScale: opt.id } })}
                className={`rounded-lg border px-2 py-2 text-center transition ${
                  active
                    ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-200 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <div className={`font-semibold ${opt.cls}`}>Aa</div>
                <div className="mt-1 text-[10px] font-semibold tracking-wider">{opt.label.toUpperCase()}</div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
