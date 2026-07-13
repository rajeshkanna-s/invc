import { TemplatesRow } from "./TemplatesRow";
import { BusinessSection } from "./BusinessSection";
import { ClientSection } from "./ClientSection";
import { InvoiceDetailsSection } from "./InvoiceDetailsSection";
import { ItemsSection } from "./ItemsSection";
import { TotalsCard } from "./TotalsCard";
import { NotesSection } from "./NotesSection";

export function EditorTab() {
  return (
    <div className="space-y-4">
      <TemplatesRow />
      <BusinessSection />
      <ClientSection />
      <InvoiceDetailsSection />
      <ItemsSection />
      <TotalsCard />
      <NotesSection />
    </div>
  );
}
