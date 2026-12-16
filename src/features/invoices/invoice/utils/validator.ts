import { InvoiceDiscount, InvoicePaymentStatus, InvoiceStatus, InvoiceType, NewInvoice } from "../../types/invoice";

const validInvoiceTypes: InvoiceType[] = [
  "none",
  "taxable",
  "exempt",
];

const invoiceStatuses: InvoiceStatus[] = [
  "draft",
  "cancelled",
  "issued"
]

const invoicePaymentStatuses: InvoicePaymentStatus[] = [
  "unpaid",
  "partially_paid",
  "paid"
]


export type InvoiceValidationErrors = Partial<
  Record<keyof NewInvoice, string>
>

export function validateInvoiceCreateData(
  invoice: NewInvoice
): InvoiceValidationErrors {
  const errors: InvoiceValidationErrors = {};

  const {
    id,
    business_id,
    invoice_type,
    is_igst,
    invoice_number,
    invoice_date,
    status,
    payment_status,
    place_of_supply,
    sales_channel,
    handled_by,
  } = invoice;

  // Id, Business Id - Required
  if(!id) {
    errors.id = "Invoice ID is required.";
  }
  if(!business_id) {
    errors.business_id = "Business Id is required.";
  }

  // Invoice Type - Required + Allowed Value
  if(!invoice_type) {
    errors.invoice_type = "Invoice Type is Required";
  } else if (!validInvoiceTypes.includes(invoice_type)) {
    errors.invoice_type = "Invalid invoice type.";
  }

  // Is Igst - Required + Allowed Value
  if(is_igst == null) {
    errors.is_igst = "Is Igst is required";
  }

  // Invoice Number
  if (invoice_number !== undefined) {
    errors.invoice_number = "Invoice number must not be provided.";
  }

  // Invoice Date
  if(!invoice_date) {
    errors.invoice_date = "Invoice Date is Required";
  }

  // Invoice Status
  if(!status) {
    errors.status = "Invoice Status is Required";
  } else if (!invoiceStatuses.includes(status)) {
    errors.status = "Invalid invoice status.";
  }

  // Invoice Payment Status
  if(!payment_status) {
    errors.payment_status = "Invoice Payment Status is Required";
  } else if (!invoicePaymentStatuses.includes(payment_status)) {
    errors.payment_status = "Invalid invoice payment status.";
  }

  // Place of Supply, Sales Channel, Handled By - Required
  if(!place_of_supply) {
    errors.place_of_supply = "Place of supply is required.";
  }
  if(!sales_channel) {
    errors.sales_channel = "Sales Channel is required";
  }
  if(!handled_by) {
    errors.handled_by = "Handled By is required.";
  }

  return errors;
}



export type DiscountValidationErrors = Partial<
  Record<keyof InvoiceDiscount, string>
>;

// Discount Value Validator
export function validateDiscount(
  discount: InvoiceDiscount
): DiscountValidationErrors {
  const errors: DiscountValidationErrors = {};

  const {
    invoice_discount_type,
    invoice_discount_value,
    invoice_discount_amount
  } = discount

  switch (invoice_discount_type) {
    case 'percentage':
      if(invoice_discount_value <= 0) {
        errors.invoice_discount_value = "Discount percentage cannot be less than or equal to 0%.";
      }
      if(invoice_discount_value > 100) {
        errors.invoice_discount_value = "Discount percentage cannot exceed 100%.";
      }
      break;
  
    case 'fixed':
      if(invoice_discount_value > numDiscountBaseAmount) {
        errors.invoice_discount_value = 'Discount cannot exceed the item amount.'
      }
      break;
  }
  
  return errors;
}