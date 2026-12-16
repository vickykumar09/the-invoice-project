import { InvoiceRefund } from "@/features/invoices/invoice-transactions/types";
import { supabase } from "@/libs/api/supabase";
import { Result } from "@/types/shared";

export const insertInvoiceRefund = async(
  invoiceId: string,
  refundData: InvoiceRefund
): Promise<Result<InvoiceRefund>> => {
  // 1. CHECK :

  // Fetch the invoice and check that is exists.
  // Check that it belongs to the current business.
  // Check that its invoice_status allows refunds (e.g. issued)
  // Check its current payment_status (e.g. reject if paid).
  // Validate refund input (amount, method, etc.).

  const { data, error } = await supabase
    .from('invoices')
    .select('payment_status')
    .eq('invoice_id', invoiceId)

  // 2. SET :
  const invoicePayment: InvoicePayment = {
    ...paymentData,

    business_id: businessInfo.code,
    invoice_id: invoiceId,
  };

  // 3. VALIDATE :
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

  // 4. DB OPERATION :
  try {
    const { data, error } = await supabase
      .from("invoice_payments")
      .insert(invoicePayment)
      .select();
  } catch (error) {
    console.log(error)
  }
}