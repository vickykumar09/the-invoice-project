import { InvoicePayment } from "../../types/transactions";


// Invoice Payment Validator
export type InvoicePaymentValidationErrors = Partial<
  Record<keyof InvoicePayment, string>
>

export function validateInvoicePayment(
  invoicePayment: Partial<InvoicePayment>
): InvoicePaymentValidationErrors {
  const errors: InvoicePaymentValidationErrors = {};

  // Required fields
  if (!invoicePayment.id) {
    errors.id = "Item ID is required.";
  }

  if(!invoicePayment.amount) {
    errors.amount = "Amount is required."
  }

  if(!invoicePayment.method) {
    errors.method = "Payment Method is required."
  }

  return errors;
}

// Invoice Credit Note Validator
// Invoice Refund Validator