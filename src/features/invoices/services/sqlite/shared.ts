import { SQLiteDatabase } from "expo-sqlite";
import { InvoicePaymentStatus, InvoiceStatus, InvoiceType } from "../../types/invoice";
import { Result } from "@/types/shared";
import { businessInfo } from "@/constants/business";

// ------ Invoice Existence Check ------ //
type InvoiceCheck = {
  invoice_type: InvoiceType;
  is_igst: number;
  status: InvoiceStatus;
  payment_status: InvoicePaymentStatus;
};

export const getInvoiceProperties = async (
  db: SQLiteDatabase,
  invoiceId: string
): Promise<Result<InvoiceCheck>> => {
  try {
    const res = await db.getFirstAsync<InvoiceCheck>(
      `SELECT 
        invoice_type,
        is_igst,
        status,
        payment_status
      FROM invoices
      WHERE id = ? AND business_id = ?`,
      [invoiceId, businessInfo.code]
    )

    console.log('RES', res)

    if (!res) {
      return {
        success: false,
        error: {
          code: "NOT_FOUND_ERROR",
          message: "Invoice not found.",
        },
      };
    }

    return {
      success: true,
      data: res
    };
  } catch (error) {
    console.error("Failed to fetch invoice properties:", error);
    return {
      success: false,
      error: {
        code: "DATABASE_ERROR",
        message: "Failed to fetch invoice properties.",
      },
    };
  }
};
