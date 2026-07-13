export interface FontDef {
  family: string;
  category: "sans" | "serif" | "display";
}

export const FONTS: FontDef[] = [
  { family: "Inter", category: "sans" },
  { family: "Roboto", category: "sans" },
  { family: "Poppins", category: "sans" },
  { family: "Lato", category: "sans" },
  { family: "Montserrat", category: "sans" },
  { family: "Playfair Display", category: "serif" },
  { family: "Merriweather", category: "serif" },
  { family: "Nunito", category: "sans" },
  { family: "Raleway", category: "sans" },
  { family: "Open Sans", category: "sans" },
  { family: "Source Sans 3", category: "sans" },
  { family: "Work Sans", category: "sans" },
  { family: "DM Sans", category: "sans" },
  { family: "Space Grotesk", category: "sans" },
  { family: "Manrope", category: "sans" },
  { family: "Lora", category: "serif" },
  { family: "Rubik", category: "sans" },
  { family: "Karla", category: "sans" },
  { family: "Josefin Sans", category: "display" },
  { family: "Oswald", category: "display" },
  { family: "PT Serif", category: "serif" },
  { family: "Crimson Text", category: "serif" },
  { family: "Fira Sans", category: "sans" },
  { family: "Cabin", category: "sans" },
  { family: "Quicksand", category: "sans" },
];

const loaded = new Set<string>();

export function loadGoogleFont(family: string) {
  if (typeof document === "undefined") return;
  if (loaded.has(family)) return;
  loaded.add(family);
  const id = `gf-${family.replace(/\s+/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
    family,
  )}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
}
