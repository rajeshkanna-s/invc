import { useEffect, useState } from "react";
import { Palette, Building2, User, FileText, ListChecks, Wallet, StickyNote, Calculator } from "lucide-react";
import { TemplatesRow } from "./TemplatesRow";
import { BusinessSection } from "./BusinessSection";
import { ClientSection } from "./ClientSection";
import { InvoiceDetailsSection } from "./InvoiceDetailsSection";
import { ItemsSection } from "./ItemsSection";
import { TotalsCard } from "./TotalsCard";
import { NotesSection } from "./NotesSection";
import { PaymentSection } from "./PaymentSection";

const SECTIONS = [
  { id: "sec-template", label: "Template", icon: Palette, Component: TemplatesRow },
  { id: "sec-business", label: "Business", icon: Building2, Component: BusinessSection },
  { id: "sec-client", label: "Client", icon: User, Component: ClientSection },
  { id: "sec-details", label: "Invoice Details", icon: FileText, Component: InvoiceDetailsSection },
  { id: "sec-items", label: "Items", icon: ListChecks, Component: ItemsSection },
  { id: "sec-totals", label: "Totals", icon: Calculator, Component: TotalsCard },
  { id: "sec-payment", label: "Payment", icon: Wallet, Component: PaymentSection },
  { id: "sec-notes", label: "Notes", icon: StickyNote, Component: NotesSection },
] as const;

export function EditorTab() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 130;
    window.scrollTo({ top: y, behavior: "smooth" });
    setActive(id);
  };

  return (
    <>
      {/* Fixed icon rail pinned to the far-left edge of the viewport */}
      <nav
        aria-label="Editor sections"
        className="fixed left-2 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-md lg:flex print:hidden"
      >
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const isActive = active === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollTo(s.id)}
              title={s.label}
              aria-label={s.label}
              className={`group relative flex h-9 w-9 items-center justify-center rounded-lg transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                {s.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-4">
        {SECTIONS.map(({ id, Component }) => (
          <div key={id} id={id} className="scroll-mt-32">
            <Component />
          </div>
        ))}
      </div>
    </>
  );
}

