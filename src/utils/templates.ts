export interface TemplatePreset {
  id: string;
  name: string;
  color: string;
}

export const TEMPLATES: TemplatePreset[] = [
  { id: "modern-blue", name: "Modern Blue", color: "#3b82f6" },
  { id: "midnight", name: "Midnight", color: "#0f172a" },
  { id: "emerald", name: "Emerald", color: "#10b981" },
  { id: "crimson", name: "Crimson", color: "#dc2626" },
  { id: "violet", name: "Violet", color: "#8b5cf6" },
  { id: "amber", name: "Amber", color: "#f59e0b" },
  { id: "slate", name: "Slate", color: "#475569" },
  { id: "rose-gold", name: "Rose Gold", color: "#e11d48" },
];

export const getTemplate = (id: string) =>
  TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
