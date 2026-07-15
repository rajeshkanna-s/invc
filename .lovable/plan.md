Based on your choice of workflow & automation, quick add-on, and medium complexity, I recommend adding a **Smart Invoice Numbering + Status Workflow** enhancement that stays inside the existing editor and header without needing a new tab or backend.

### What we will build

1. **Auto-incrementing invoice numbers**
   - Add `invoiceNumberPrefix`, `invoiceNumberSuffix`, and `invoiceNumberCounter` to `InvoiceMeta`.
   - Build a small control inside the **Invoice Details** section: prefix input, suffix input, next-number input, and a "Generate next number" button.
   - Persist the counter in `localStorage` so every new invoice starts from the next number.
   - Existing manual invoice number editing remains untouched; the user can still override it.

2. **Quick status actions in the header**
   - Add a status badge + dropdown in the top bar (currently Save/Print/Export).
   - One-click **Mark as Sent** → sets status to `sent` and records `sentDate`.
   - One-click **Mark as Paid** → sets status to `paid`, records `paidDate`, and optionally enables the PAID seal.
   - Keep the existing **Clear payment** flow.

3. **Overdue detection**
   - When status is `sent` and the due date has passed, show an **Overdue** badge in the header and preview.
   - Optional: add a small "Due in X days" / "Overdue by X days" text near the due date field.

4. **History tab filtering by status**
   - Add small filter chips (All / Draft / Sent / Paid / Overdue) in the History tab so users can quickly find invoices by status.

### Why this fits your request

- It is pure workflow automation — fewer manual steps, less copy-paste, and better tracking.
- It is a **quick add-on** because it reuses the existing editor, header, and `localStorage` patterns; no new tabs, no Cloud setup, no routing changes.
- Complexity 4 is right: several fields and interactions, but all within familiar components and local state.

### Technical notes

- All data remains in the browser (`localStorage`).
- No backend, no Lovable Cloud, no new dependencies.
- Changes touch:
  - `src/types/invoice.ts`
  - `src/context/InvoiceContext.tsx`
  - `src/components/editor/InvoiceDetailsSection.tsx`
  - `src/components/layout/AppLayout.tsx` (header status actions)
  - `src/components/editor/HistoryTab.tsx` (status filters)
  - `src/components/preview/InvoicePreview.tsx` (overdue badge / due date helper text)

### Out of scope for this plan

- Cloud sync / multi-user accounts
- Email sending
- Recurring invoice generation
- PDF auto-naming with counter

If you want any of these added later, they can be layered on top of this foundation.

Approve this plan and I will implement it in the existing build.