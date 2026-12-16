import { Invoice } from "./invoice";
import { ItemType, RateType, ValueType } from "@/types/shared";

// Database Types, Form Types, Submission Types

// ------ INVOICE ITEM DB ------ //
export type InvoiceItem = {
  id: string;
  business_id: string;
  invoice_id: string;

  item_id: string | null;
  type: ItemType;
  name: string;
  description: string | null;
  measure_unit_id: number;
  rate: number;

  quantity: number;
  amount: number;
  amount_excluding_tax: number;

  discount_type: ValueType;
  discount_value: number;
  discount_amount: number;

  allocated_invoice_discount_amount: number;
  total_amount: number;

  created_at: string;
  updated_at: string;
  is_synced: boolean;
}

// ------ INVOICE ITEM TAX DB ------ //
export type InvoiceItemTax = {
  invoice_item_id: string;

  hsn_sac_code: string | null;
  rate_type: RateType;
  tax_rate: number;

  taxable_amount: number;

  cgst_rate: number;
  cgst_amount: number;
  sgst_rate: number;
  sgst_amount: number;
  igst_rate: number;
  igst_amount: number;
  
  created_at: string;
  updated_at: string;
  is_synced: boolean;
}

// ------ INVOICE ITEM FORM FIELDS ------ //
export type InvoiceItemFormFields = Pick<
  InvoiceItem,
  | 'type'
  | 'name'
  | 'description'
  | 'measure_unit_id'
  | 'rate'
  | 'quantity' 
  | 'discount_type'
  | 'discount_value'
> & Pick<
  InvoiceItemTax,
  | 'hsn_sac_code'
  | 'rate_type'
  | 'tax_rate'
>


// ------ INVOICE ITEM FORM DATA ------ //
export type InvoiceItemFormData = InvoiceItemFormFields &
Pick<
  InvoiceItem,
  | 'item_id'
>

// ------ INVOICE ITEM INSERT DATA ------ //
export type NewInvoiceItem = Omit<
  InvoiceItem,
  | "allocated_invoice_discount_amount"
  | "total_amount"
>

// ------ INVOICE ITEM TAX FORM DATA ------ //
// ------ INVOICE ITEM TAX INSERT DATA ------ //
export type NewInvoiceItemTax = Pick<
  InvoiceItemTax,
  | "invoice_item_id"
  | "hsn_sac_code"
  | "rate_type"
  | "tax_rate"
  | "created_at"
  | "updated_at"
  | 'is_synced'
>;


export type InvoiceItemSummaryParams = Pick<
  Invoice,
  | 'invoice_type'
  | 'is_igst'
  | 'subtotal'
  | 'invoice_discount_amount'
> & Pick<
  InvoiceItem,
  | 'quantity'
  | 'rate'
  | 'discount_type'
  | 'discount_value'
> & Pick<
  InvoiceItemTax,
  | 'rate_type'
  | 'tax_rate'
>