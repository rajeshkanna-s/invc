export interface BusinessDetails {
  name: string;
  logoDataUrl?: string;
  address: string;
  email: string;
  phone: string;
  website?: string;
  taxId?: string;
}

export interface ClientDetails {
  name: string;
  company?: string;
  address: string;
  email: string;
  phone?: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
  discountPercent: number;
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";

export interface InvoiceMeta {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  poNumber?: string;
  currency: string;
  status: InvoiceStatus;
}

export type TemplateId = "classic" | "modern" | "minimal" | "bold";
export type LogoPosition = "left" | "center" | "right";
export type AccentStyle = "solid" | "outline" | "gradient";

export interface DesignSettings {
  templateId: TemplateId;
  fontFamily: string;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  backgroundColor: string;
  fontSizeScale: number;
  accentStyle: AccentStyle;
  logoPosition: LogoPosition;
}

export interface Invoice {
  id: string;
  business: BusinessDetails;
  client: ClientDetails;
  meta: InvoiceMeta;
  items: LineItem[];
  notes?: string;
  terms?: string;
  shipping?: number;
  signatureDataUrl?: string;
  design: DesignSettings;
  createdAt: string;
  updatedAt: string;
}
