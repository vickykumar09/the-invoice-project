import { InvoiceItem, InvoiceItemTax } from "../../types/item";

export type InvoiceItemValidationErrors = Partial<
  Record<keyof InvoiceItem, string>
>

export function validateInvoiceItem(
  invoiceItem: InvoiceItem
) : InvoiceItemValidationErrors {
  const errors: InvoiceItemValidationErrors = {};

  const {
    id,
    business_id,
    invoice_id,
    item_id,
    type,
    name,
    description,
    measure_unit_id,
    rate,
    quantity,
    amount,
    amount_excluding_tax,
    discount_type,
    discount_value,
    discount_amount,
  } = invoiceItem

  // Required Fields
  if(!id) {
    errors.id = "Invoice Item ID is required."
  }
  if(!business_id) {
    errors.business_id = "Business ID is required."
  }
  if(!invoice_id) {
    errors.invoice_id = "Invoice ID is required."
  }
  if(!type) {
    errors.type = "Invoice Item ID is required."
  }
  if(!name) {
    errors.name = "Item name is required."
  }
  if(!measure_unit_id) {
    errors.measure_unit_id = "Item measure unit is required."
  }
  if(!rate) {
    errors.rate = "Rate is required."
  }
  if(!quantity) {
    errors.quantity = "Quantity is required."
  }
  if(!amount) {
    errors.amount = "Amount is required."
  }
  if(!amount_excluding_tax) {
    errors.amount_excluding_tax = "Amount Excluding Tax is required."
  }
  if(!discount_type) {
    errors.discount_type = "Discount Type is required."
  }
  if(!discount_value) {
    errors.discount_value = "Discount Value is required."
  }
  if(!discount_amount) {
    errors.discount_amount = "Discount Amount is required."
  }
  return errors;
}


// Invoice Item Tax Validator
export type InvoiceItemTaxValidationErrors = Partial<
  Record<keyof InvoiceItemTax, string>
>

export function validateInvoiceItemTax(
  invoiceItemTax: InvoiceItemTax
) : InvoiceItemTaxValidationErrors {
  const errors: InvoiceItemTaxValidationErrors = {};

  const {
    invoice_item_id,
    hsn_sac_code,
    rate_type,
    tax_rate
  } = invoiceItemTax

  // Required Fields
  if(!invoice_item_id) {
    errors.invoice_item_id = "Invoice Item ID is required."
  }
  if(!hsn_sac_code) {
    errors.hsn_sac_code = "Business ID is required."
  }
  if(!rate_type) {
    errors.rate_type = "Invoice ID is required."
  }
  if(!tax_rate) {
    errors.tax_rate = "Invoice Item ID is required."
  }
  return errors;
}