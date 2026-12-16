import { getDB } from "@/libs/db/database";
import * as Crypto from "expo-crypto";
import { businessInfo } from "@/constants/business";
import { Result } from "@/types/shared";
import { InvoicePayment } from "@/features/invoices/invoice-transactions/types";
import { validateInvoicePayment } from "@/features/invoices/invoice-transactions/utils/validator";


// Get Payments of an invoice
export const getInvoicePayments = async(
  invoiceId: string
): Promise<InvoicePayment[]> => {
  try {
    const db = await getDB();
    const res = await db.getAllAsync<InvoicePayment>(
      `
      SELECT *
      FROM invoice_payments
      WHERE invoice_id = ?
      ORDER BY paid_at DESC
      `,
      [invoiceId]
    )
    console.log(res, res.length)
    return res;
  } catch (error) {
    throw error;
  }
}

// Update an Invoice Payment Status
export const updateInvoicePaymentStatus = async(
  invoiceId: string
) =>  {
  try {
    const db = await getDB();
    const res = await db.runAsync(
      `
      UPDATE invoices
      SET
        payment_status = $payment_status
      WHERE id = $invoice_id;
      `,
      {
        $payment_status: 'paid',
        $invoice_id: invoiceId
      }
    )
  } catch (error) {
    throw error;
  }
}

// Add an Invoice Payment to Invoice Payments Table - only if invoice payment status is not 'paid'
export const insertInvoicePayment = async(
  invoiceId: string,
  paymentData: InvoicePayment,
): Promise<Result<InvoicePayment>> => {
  const db = await getDB();

  // 1. Check whether the invoice payment status is paid or not.
  const invoice = await db.getFirstAsync<{ payment_status: string }>(
    `SELECT payment_status
    FROM invoices
    WHERE id = ?`,
    [invoiceId]
  );

  if (!invoice) {
    return { 
      success: false,
      error: {
        code: "NOT_FOUND_ERROR",
        message: "Invoice not found."
      }
    };
  }

  if (invoice.payment_status === 'paid') {
    return {
      success: false, 
      error: {
        code: "DATABASE_ERROR",
        message: "Cannot add payment to an already paid invoice."
      }
    };
  }
  
  // 2. Set system-generated values
  const now = new Date().toISOString();
  const invoicePayment: InvoicePayment = {
    ...paymentData,

    id: Crypto.randomUUID(),
    business_id: businessInfo.code,
    invoice_id: invoiceId,
    status: 'PENDING',
    created_at: now,
    updated_at: now,
    is_synced: false,
  };

  // 3. Validate Insert Item Object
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
  const columns = Object.keys(invoicePayment);
  const values = Object.values(invoicePayment);

  const placeholders = values.map(() => "?").join(", ");

  try {
    await db.runAsync(
      `
      INSERT INTO invoice_payments (${columns.join(", ")})
      VALUES (${placeholders})
      `,
      values
    )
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