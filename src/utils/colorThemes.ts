export interface ColorTheme {
  name: string;
  primary: string;
  secondary: string;
  text: string;
  background: string;
}

export const COLOR_THEMES: ColorTheme[] = [
  { name: "Indigo", primary: "#4f46e5", secondary: "#818cf8", text: "#111827", background: "#ffffff" },
  { name: "Emerald", primary: "#059669", secondary: "#34d399", text: "#0f172a", background: "#ffffff" },
  { name: "Rose", primary: "#e11d48", secondary: "#fb7185", text: "#111827", background: "#ffffff" },
  { name: "Amber", primary: "#d97706", secondary: "#fbbf24", text: "#1f2937", background: "#fffbeb" },
  { name: "Slate", primary: "#0f172a", secondary: "#475569", text: "#0f172a", background: "#ffffff" },
  { name: "Ocean", primary: "#0284c7", secondary: "#38bdf8", text: "#0c4a6e", background: "#f0f9ff" },
  { name: "Violet", primary: "#7c3aed", secondary: "#a78bfa", text: "#1e1b4b", background: "#ffffff" },
  { name: "Charcoal", primary: "#111827", secondary: "#6b7280", text: "#111827", background: "#f9fafb" },
  { name: "Teal", primary: "#0d9488", secondary: "#5eead4", text: "#134e4a", background: "#ffffff" },
  { name: "Coral", primary: "#f43f5e", secondary: "#fda4af", text: "#1f2937", background: "#fff1f2" },
];
