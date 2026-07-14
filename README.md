# 🧾 Invoice Studio — Premium Client-Side Invoice Generator

Invoice Studio is a modern, fully-featured, and privacy-first invoice generator that runs entirely in the browser. Design, customize, and export professional PDF invoices without any signups, servers, or data collection. All calculations and operations are done 100% locally on the client-side.

---

## ✨ Features

### 🛠️ Powerful Editor & Customization
* **Sender & Client Sections:** Easily configure Sender details (with custom logo upload) and Recipient/Client details.
* **Smart Line Items:** Add items with detailed descriptions, HSN codes, and custom notes per item.
* **Custom Columns:** Dynamically add text or number columns to your invoice tables, with an option to include custom numeric column values in the total amount calculation.
* **Flexible Totals Card:** Automatic calculation of Subtotal, custom Discounts (percentage), Dual Taxes, Shipping Charges, Amount Paid, and Balance Due.

### 🎨 Design System & Customizer
* **Custom Templates:** Choose from 4 distinct layout styles:
  * **Standard:** Clean, classic professional layout.
  * **Spreadsheet:** Grid-aligned design for detailed billing.
  * **Continental:** Modern layout with highlighted headers.
  * **Compact:** High-density style optimized for printing many items on a single page.
* **Color Customizer:** Full control over Primary Color, Background, Labels, and Font colors to match your brand.
* **Typography Controls:** Select from various font families and adjust typography scale (`Small`, `Medium`, `Big`, `Extra Big`).

### 🏛️ Digital Seals & Stamps
* **Dynamic Digital Seal:** Drag-and-drop digital stamp/seal feature to authenticate invoices.
* **Seal Styles:** 5 pre-built professional designs: `Classic`, `Round`, `Rounded`, `Ribbon`, and `Badge`.
* **Custom Position & Rotation:** Fully adjust the X/Y coordinates, rotation angle, and color of the digital stamp to place it exactly where you need.

### 📊 Advanced Data Tools
* **Bulk Upload:** Import large numbers of line items instantly using CSV or Excel file formats.
* **Local Saved Items:** Manage and pick from a list of saved products/services for rapid invoice creation.
* **Auto-Save & History:** Access previously generated invoices from the built-in local history log, allowing you to edit or reuse them at any time.
* **Status Tracking:** Mark invoices as `Draft`, `Sent`, `Paid`, or `Overdue` for internal organization.

---

## 🚀 Tech Stack

* **Core Framework:** React 19 (running on TanStack Start with SSR compatibility)
* **Routing & State:** TanStack Router & TanStack Query (React Query)
* **Styling:** Tailwind CSS (v4)
* **PDF Engine:** jsPDF, html2canvas, and html-to-image
* **Data Processing:** xlsx (SheetJS)
* **Icons:** Lucide React

---

## 🛠️ Local Development

### Prerequisites
* **Node.js:** v18.0.0 or higher
* **Bun:** v1.2+ (Recommended for fast package management)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/rajeshkanna-s/invc.git
   cd invc
   ```

2. Install dependencies:
   ```bash
   # Using Bun (Recommended)
   bun install

   # Or using npm
   npm install
   ```

3. Start the local development server:
   ```bash
   # Using Bun
   bun run dev

   # Or using npm
   npm run dev
   ```

4. Build the application for production:
   ```bash
   # Using Bun
   bun run build

   # Or using npm
   npm run build
   ```

---

## 🌐 Deployment

This project is configured to deploy seamlessly to **Netlify** with zero additional configuration. 

### Netlify Settings
* **Build Command:** `bun run build` (or `npm run build`)
* **Publish Directory:** `dist/client`
* **SSR Support:** Automatic edge rendering/routing is handled by Nitro under the hood.

---

## 🔒 Security & Privacy

* **100% Client-Side:** No invoice data is ever sent to a server. Your financial info, client details, and business logo remain private to your local browser storage.
* **No Database/Signups:** Zero account creation or tracking cookies are utilized.
