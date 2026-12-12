import { InvoiceItem, InvoiceItemForm } from "../../types/item";

export const INITIAL_INVOICE_ITEM_STATE: InvoiceItemForm = {
  type: 'product',
  name: '',
  description: '',
  measure_unit_id: 0,
  rate: 0,
  quantity: 1,
  discount_type: 'none',
  discount_value: 0,

  hsn_sac_code: '',
  rate_type: 'inclusive',
  tax_rate: 0
};