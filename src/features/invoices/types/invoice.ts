import { ValueType } from "@/types/shared"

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


// ------ SQLite DB Table Types ------ //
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
  order_id: string | null;
  order_date: string | null;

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


// ------ Derived Types ------ //
export type InvoiceOrderProps = {
  order_id: string,
  order_datetime: string,
  order_status: string
}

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
  | 'order_id'
  | 'order_date'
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