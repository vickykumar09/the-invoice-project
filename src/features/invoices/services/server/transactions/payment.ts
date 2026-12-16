/**
 * Handles invoice payment operations.
 *
 *  - Creates and manages invoice payments through direct server requests rather than local SQLite synchronization.
 *  - Maintains payment records and ensures payment-related validations are handled by the server.
 */

import { validateInvoicePayment } from "@/features/invoices/invoice-transactions/utils/validator";
import { supabase } from "@/libs/api/supabase";

export const insertInvoicePayment = async(
  invoiceId: string,
  paymentData: InvoicePayment,
): Promise<Result<InvoicePayment>> => {
  // 1. CHECK : whether the invoice payment status is paid or not.

  // Fetch the invoice and check that it exists.
  // Check that it belongs to the current business.
  // Check that its invoice_status allows payments (e.g. issued).
  // Check its current payment_status (e.g. reject if paid).
  // Validate payment input (amount, method, etc.).
  // Insert the payment.
  // Recalculate and update the invoice's payment status.
  
  const { data, error } = await supabase
    .from("invoices")
    .select("payment_status")
    .eq("invoice_id", invoiceId);

  // 2. SET : system-generated values
  const invoicePayment: InvoicePayment = {
    ...paymentData,

    business_id: businessInfo.code,
    invoice_id: invoiceId,
  };

  // 3. VALIDATE : Insert Item Object
  const errors = validateInvoicePayment(invoicePayment);
  console.log(errors)

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid invoice.",
        fields: errors,
      },
    };
  }
  
  // 4. DB operation
  try {
    const { data, error } = await supabase
      .from("invoice_payments")
      .insert(invoicePayment)
      .select();

    return {
      success: true, 
      data: invoicePayment
    };
  } catch (error) {
    console.log(error)
    return { 
      success: false, 
      error: {
        code: "DATABASE_ERROR",
        message: "Failed to create invoice."
      }
    };
  }
}


// Update Invoice Payment Status