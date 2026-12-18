import { ValueType } from "@/types/shared"
import { InvoiceCustomerData } from "./customer"
import { InvoiceChildEntity, InvoiceMetaEntity } from "./transactions"

// ------ BASE TYPES ------
export type InvoiceType = 
  | 'none'
  | 'taxable'
  | 'exempt'

export type InvoiceStatus =
  | "draft"
  | "issued"
  | "cancelled"

export type InvoicePaymentStatus = 
  | 'unpaid'
  | 'partially_paid'
  | 'paid'
  
export type InvoiceRoundOffMode = 
  | 'none'
  | 'up'
  | 'down'

// ------ INVOICE DB ------ //
export type Invoice = {
  id: string;
  business_id: string;

  invoice_type: InvoiceType;
  is_igst: boolean;

  invoice_number: string | null;
  invoice_date: string;
  status: InvoiceStatus;
  payment_status: InvoicePaymentStatus;

  place_of_supply: string;
  sales_channel: string;
  handled_by: string;

  subtotal: number;
  item_discounts_total: number;

  invoice_discount_type: ValueType;
  invoice_discount_value: number;
  invoice_discount_amount: number;

  round_off_mode: InvoiceRoundOffMode;
  round_off_amount: number;

  grand_total: number;
  paid_total: number;
  
  payment_due_date: string | null;
  internal_note: string | null;

  created_at: string;
  issued_at: string | null;
  cancelled_at: string | null;
  updated_at: string;

  is_synced: boolean;
}

// ------ INVOICE TAX DB ------ //
export type InvoiceTax = {
  invoice_id: string;
  
  taxable_total: number;
  cgst_total: number;
  sgst_total: number;
  igst_total: number;
  cess_total: number;
  
  created_at: string;
  updated_at: string;
  is_synced: boolean;
} 

// ------ NEW INVOICE CREATE DATA ------ //
export type NewInvoice = Pick<
  Invoice,
  | 'id'
  | 'business_id'
  | 'invoice_type'
  | 'is_igst'
  | 'invoice_number'
  | 'invoice_date'
  | 'status'
  | 'payment_status'
  | 'place_of_supply'
  | 'sales_channel'
  | 'handled_by'
  | 'created_at'
  | 'updated_at'
  | 'is_synced'
>

export type CreateInvoice = Pick<
  Invoice,
  | 'id'
  | 'business_id'
  | 'invoice_type'
  | 'is_igst'
  | 'invoice_number'
  | 'invoice_date'
  | 'status'
  | 'payment_status'
  | 'place_of_supply'
  | 'sales_channel'
  | 'handled_by'
  | 'created_at'
  | 'updated_at'
  | 'is_synced'
>

// ------ Derived Types ------ //
export type InvoiceInfoProps = Pick<
  Invoice,
  | 'invoice_number'
  | 'invoice_date'
  | 'status'
  | 'payment_status'
>;

export type InvoiceDetailsProps = Pick<
  Invoice,
  | 'is_igst'
  | 'place_of_supply'
  | 'sales_channel'
  | 'handled_by'
>;

export type InvoiceDiscountProps = Pick<
  Invoice,
  | 'invoice_discount_type'
  | 'invoice_discount_value'
  | 'invoice_discount_amount'
>;

export type InvoiceMetaProps = Pick<
  Invoice,
  | 'created_at'
  | 'issued_at'
  | 'cancelled_at'
  | 'updated_at'
>

export type InvoiceRoundOffProps = Pick<
  Invoice,
  | 'round_off_mode'
  | 'round_off_amount'
>

export type InvoiceSummary = Pick<
  Invoice,
  | 'is_igst'
  | 'subtotal'
  | 'item_discounts_total'
  | 'invoice_discount_amount'
  | 'round_off_mode'
  | 'round_off_amount'
  | 'grand_total'
  | 'paid_total'
> & Pick<
  InvoiceTax,
  | 'taxable_total'
  | 'cgst_total'
  | 'sgst_total'
  | 'igst_total'
  | 'cess_total'
>


// ------ INVOICE DISPATCH ------ //

export type InvoiceActivityTypes =
  | 'invoice_created'
  | 'invoice_issued'
  | 'invoice_cancelled'
  | 'payment_received'
  | 'credit_note_issued'
  | 'debit_note_issued'
  | 'refund_processed'
  | 'review_added'
  | 'invoice_downloaded'
  | 'invoice_shared'
  | 'status_changed'



export type InvoiceDispatch = 
  InvoiceChildEntity &
  InvoiceMetaEntity & {
  transport_mode:
    | 'road'
    | 'rail'
    | 'air'
    | 'sea'
    | 'courier'
    | 'other'

  transporter_name: string;
  vehicle_number: string;
  transport_document_number: string;
  eway_bill_number: string;

  dispatch_date: string;
  expected_delivery_date: string;

  remarks: string;

  created_at: string;
  updated_at: string;
  is_synced: boolean;
}



export type InvoiceFeedback = 
  InvoiceChildEntity & {
  rating: number;
  comment: string;
  reviewed_at: string;
}

export type InvoiceActivity = 
  InvoiceChildEntity & {
  type: InvoiceActivityTypes;
  title: string;
  description: string;
  created_at: string;
}


// ------ UI TYPES ------ //
export type InvoiceCardData = Pick<
  Invoice & 
  InvoiceCustomerData,
  | "id"
  | "bill_to_name"
  | "grand_total"
  | "created_at"
  | "status"
>

export type InvoiceHeroProps = Pick<
  Invoice & 
  InvoiceCustomerData,
  | 'bill_to_name'
  | 'invoice_number'
  | 'grand_total'
  | 'created_at'
  | 'status'
>

export type MonthlyAnalyticsCardProps = {
  monthKey: string;
  monthLabel: string;
  totalInvoices: number;
  totalAmount: number;
};