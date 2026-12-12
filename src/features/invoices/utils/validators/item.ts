import { ItemType, ValueType } from "@/types/shared";
import { NewInvoiceItem, NewInvoiceItemTax } from "../../types/item";

export type InvoiceItemValidationErrors = Partial<
  Record<keyof NewInvoiceItem, string>
>

const validItemTypes: ItemType[] = [
  "product",
  "service",
];

const validDiscountTypes: ValueType[] = [
  "none",
  "percentage",
  "fixed"
];

export function validateInvoiceItemInsertData(
  invoiceItem: NewInvoiceItem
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

  // Item Type - Required + Allowed Value
  if (!type) {
    errors.type = "Item type is required.";
  } else if (!validItemTypes.includes(type)) {
    errors.type = "Invalid item type.";
  }

  // Item Name - Required + Allowed Value
  if(!name) {
    errors.name = "Item name is required."
  }

  // Mesure Unit Id - Required + Allowed Value
  if(!measure_unit_id) {
    errors.measure_unit_id = "Item measure unit is required."
  }

  // Rate - Required + Allowed Value
  if (!rate) {
    errors.rate = "Rate is required.";
  } else if (rate < 1 || rate > 1000000000) {
    errors.rate = "Rate must be between 0.01 and 1,00,00,000.";
  }

  // Quantity - Required + Allowed Value
  if (!quantity) {
    errors.quantity = "Quantity is required.";
  } else if (quantity <= 0) {
    errors.quantity = "Quantity must be greater than 0";
  }

  // Amount - Required + Allowed Value
  if (!amount) {
    errors.amount = "Amount is required.";
  } else if (amount < 0) {
    errors.amount = "Amount cannot be negative.";
  }

  // Amount Excluding Tax - Required + Allowed Value
  if (!amount_excluding_tax) {
    errors.amount_excluding_tax = "Amount Excluding Tax is required.";
  } else if (amount_excluding_tax < 0) {
    errors.amount_excluding_tax = "Amount Excluding Tax cannot be negative.";
  }

  // Discount Type - Required + Allowed Value
  if (!discount_type) {
    errors.discount_type = "Discount type is required.";
  } else if (!validDiscountTypes.includes(discount_type)) {
    errors.discount_type = "Invalid Discount type.";
  }

  // Discount Value - Required + Allowed Value
  if(!discount_value) {
    errors.discount_value = "Discount Value is required."
  } else if(discount_value < 0) {
    errors.discount_value = "Discount Value Cannot be negative."
  }

  // Discount Value - Required + Allowed Value
  if(!discount_amount) {
    errors.discount_amount = "Discount Amount is required."
  } else if(discount_amount < 0) {
    errors.discount_amount = "Discount Amount Cannot be negative."
  }

  return errors;
}


// Invoice Item Tax Validator
export type InvoiceItemTaxValidationErrors = Partial<
  Record<keyof NewInvoiceItemTax, string>
>

export function validateInvoiceItemTax(
  invoiceItemTax: NewInvoiceItemTax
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
  if(!rate_type) {
    errors.rate_type = "Invoice ID is required."
  }
  if(!tax_rate) {
    errors.tax_rate = "Invoice Item ID is required."
  }
  return errors;
}