export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";
export type DateFormat = "long" | "short" | "iso" | "us";

export interface BusinessDetails {
  name: string;
  logoDataUrl?: string;
  address: string;
}

export interface ClientDetails {
  name: string;
  address: string;
}

export interface LineItem {
  id: string;
  description: string;
  hsn?: string;
  notes?: string;
  quantity: number;
  unitPrice: number;
  tax1Percent: number;
  tax2Percent: number;
  taxEnabled: boolean;
  customValues?: Record<string, string | number>;
}

export interface CustomColumn {
  id: string;
  name: string;
  type: "text" | "number";
  includeInAmount?: boolean;
}

export type TemplateStyle = "standard" | "spreadsheet" | "continental" | "compact";
export type FontScale = "small" | "medium" | "big" | "moreBig";

export interface InvoiceMeta {
  invoiceNumber: string;
  invoiceNumberPrefix?: string;
  invoiceNumberSuffix?: string;
  invoiceNumberCounter?: number;
  status: InvoiceStatus;
  issueDate: string; // yyyy-mm-dd
  dueDate: string;
  dateFormat: DateFormat;
  currency: string;
  discountPercent: number;
  primaryColor: string;
  fontFamily: string;
  templateStyle: TemplateStyle;
  backgroundColor: string;
  labelColor: string;
  fontColor: string;
  fontScale?: FontScale;
  showDueDate?: boolean;
  taxColumns?: "both" | "tax1" | "tax2" | "none";
  tax1Label?: string;
  tax2Label?: string;
  showFooter?: boolean;
  footerText?: string;
  sentDate?: string;
  paidDate?: string;
}


export type PaymentMethod = "cash" | "upi" | "neft" | "imps" | "cheque" | "card" | "other";

export type SealStyle = "classic" | "round" | "rounded" | "ribbon" | "badge";

export interface PaymentDetails {
  advanceLabel?: string;
  method?: PaymentMethod;
  reference?: string;
  paidDate?: string;
  advancePaid?: number;
  seal?: {
    enabled: boolean;
    x: number;
    y: number;
    rotation?: number;
    style?: SealStyle;
    color?: string;
  };
}

export interface Invoice {
  id: string;
  templateId: string;
  business: BusinessDetails;
  client: ClientDetails;
  meta: InvoiceMeta;
  items: LineItem[];
  notes: string;
  taxInclusive: boolean;
  payment?: PaymentDetails;
  customColumns?: CustomColumn[];
  createdAt: string;
  updatedAt: string;
}
