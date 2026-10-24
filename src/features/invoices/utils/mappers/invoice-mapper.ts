import { 
  Invoice,
  InvoiceInfoProps,
  InvoiceDetailsProps,
  InvoiceDiscountProps,
  InvoiceRoundOffProps,
  InvoiceSummary,
  InvoiceMetaProps,
  InvoiceTax,
} from "../../types/invoice";

export function mapInvoice(
  invoice: Invoice
): {
  info: InvoiceInfoProps,
  details: InvoiceDetailsProps,
  discount: InvoiceDiscountProps,
  roundoff: InvoiceRoundOffProps,
  meta: InvoiceMetaProps,
} {
  const { 
    invoice_number,
    invoice_date,
    status,
    payment_status,
    is_igst,
    place_of_supply,
    sales_channel,
    handled_by,
    order_id,
    order_date,
    invoice_discount_type,
    invoice_discount_value,
    invoice_discount_amount,
    round_off_mode,
    round_off_amount,
    created_at,
    issued_at,
    cancelled_at,
    updated_at
  } = invoice;
  
  return {
    info: { invoice_number, invoice_date, status, payment_status },
    details: { is_igst, place_of_supply, sales_channel, handled_by, order_id, order_date },
    discount: { invoice_discount_type, invoice_discount_value, invoice_discount_amount },
    roundoff: { round_off_mode, round_off_amount },
    meta: { created_at, issued_at, cancelled_at, updated_at }
  }
}


export function mapInvoiceToSummary(
  invoice: Invoice & InvoiceTax
): InvoiceSummary {
  const {
    is_igst,
    subtotal,
    item_discounts_total,
    invoice_discount_amount,
    cgst_total,
    sgst_total,
    igst_total,
    cess_total,
    round_off_mode,
    round_off_amount,
    grand_total,
    paid_total
  } = invoice

  return {
    is_igst,
    subtotal,
    item_discounts_total,
    invoice_discount_amount,
    cgst_total,
    sgst_total,
    igst_total,
    cess_total,
    round_off_mode,
    round_off_amount,
    grand_total,
    paid_total
  }
}