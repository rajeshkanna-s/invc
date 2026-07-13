import { useMemo, useState } from "react";
import { useInvoice } from "@/context/InvoiceContext";
import type { AccentStyle, LogoPosition, TemplateId } from "@/types/invoice";
import { FONTS, loadGoogleFont } from "@/utils/fonts";
import { COLOR_THEMES } from "@/utils/colorThemes";

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "modern", label: "Modern" },
  { id: "minimal", label: "Minimal" },
  { id: "bold", label: "Bold" },
];

const LOGO_POSITIONS: LogoPosition[] = ["left", "center", "right"];
const ACCENT_STYLES: AccentStyle[] = ["solid", "outline", "gradient"];

export function DesignPanel() {
  const { invoice, dispatch } = useInvoice();
  const d = invoice.design;
  const [fontSearch, setFontSearch] = useState("");

  const filtered = useMemo(
    () => FONTS.filter((f) => f.family.toLowerCase().includes(fontSearch.toLowerCase())),
    [fontSearch],
  );

  const patch = (p: Partial<typeof d>) => dispatch({ type: "PATCH_DESIGN", patch: p });

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 text-xs font-medium text-muted-foreground">Template</div>
        <div className="grid grid-cols-4 gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => patch({ templateId: t.id })}
              className={`rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                d.templateId === t.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-muted-foreground">Font</div>
        <input
          value={fontSearch}
          onChange={(e) => setFontSearch(e.target.value)}
          placeholder="Search fonts…"
          className="mb-2 w-full rounded-md border border-input bg-background px-2 py-1 text-xs"
        />
        <div className="max-h-40 overflow-y-auto rounded-md border border-border">
          {filtered.map((f) => {
            const selected = d.fontFamily === f.family;
            return (
              <button
                key={f.family}
                type="button"
                onMouseEnter={() => loadGoogleFont(f.family)}
                onClick={() => patch({ fontFamily: f.family })}
                className={`block w-full px-3 py-1.5 text-left text-sm hover:bg-muted ${selected ? "bg-primary/10 font-semibold" : ""}`}
                style={{ fontFamily: `"${f.family}", sans-serif` }}
              >
                {f.family}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="px-3 py-2 text-xs text-muted-foreground">No fonts match.</div>
          )}
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-muted-foreground">Color themes</div>
        <div className="grid grid-cols-5 gap-2">
          {COLOR_THEMES.map((t) => (
            <button
              key={t.name}
              type="button"
              title={t.name}
              onClick={() =>
                patch({
                  primaryColor: t.primary,
                  secondaryColor: t.secondary,
                  textColor: t.text,
                  backgroundColor: t.background,
                })
              }
              className="flex h-9 items-center justify-center rounded-md border border-border"
              style={{ background: `linear-gradient(135deg, ${t.primary} 50%, ${t.secondary} 50%)` }}
            >
              <span className="sr-only">{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <ColorField label="Primary" value={d.primaryColor} onChange={(v) => patch({ primaryColor: v })} />
        <ColorField label="Secondary" value={d.secondaryColor} onChange={(v) => patch({ secondaryColor: v })} />
        <ColorField label="Text" value={d.textColor} onChange={(v) => patch({ textColor: v })} />
        <ColorField label="Background" value={d.backgroundColor} onChange={(v) => patch({ backgroundColor: v })} />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Font size scale: {d.fontSizeScale.toFixed(2)}×
        </label>
        <input
          type="range"
          min={0.9}
          max={1.3}
          step={0.01}
          value={d.fontSizeScale}
          onChange={(e) => patch({ fontSizeScale: parseFloat(e.target.value) })}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Logo position</span>
          <select
            value={d.logoPosition}
            onChange={(e) => patch({ logoPosition: e.target.value as LogoPosition })}
            className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm capitalize"
          >
            {LOGO_POSITIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Accent style</span>
          <select
            value={d.accentStyle}
            onChange={(e) => patch({ accentStyle: e.target.value as AccentStyle })}
            className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm capitalize"
          >
            {ACCENT_STYLES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-border p-2">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-10 cursor-pointer rounded border border-border bg-transparent"
      />
      <div className="flex-1">
        <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-xs font-mono outline-none"
        />
      </div>
    </label>
  );
}
