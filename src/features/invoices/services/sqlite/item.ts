import { getDB } from "@/libs/db/database";
import * as Crypto from "expo-crypto";
import { businessInfo } from "@/constants/business";
import { calculateInvoiceItemBase } from "../../shared/utils/calculators/invoiceItemSummary";
import { InvoiceItem, InvoiceItemTax, NewInvoiceItem, NewInvoiceItemTax } from "../../invoice-item/types";
import { Result } from "@/types/shared";
import { getInvoiceProperties } from "./shared";
import { insertRow } from "@/libs/db/shared/insert";
import { validateInvoiceItemInsertData, validateInvoiceItemTax } from "../../invoice-item/utils/validator";

// Insert Invoice Item to an invoice
export const insertInvoiceItem = async (
  invoiceId: string,
  invoiceItemData: InvoiceItem & InvoiceItemTax,
): Promise<Result<InvoiceItem>> => {
  // 1. Get the initilized database instance
  const db = await getDB();

  // 2. Check if the invoice exists and still in draft stage
  const invoiceProperties = await getInvoiceProperties(db, invoiceId);

  // A. Database error || Invoice doesn't exist
  if (!invoiceProperties.success) {
    return invoiceProperties;
  }

  // B. Invoice exists
  const { invoice_type, status } = invoiceProperties.data;
  if (status !== "draft") {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Cannot modify an invoice that is not a draft.",
      },
    };
  }

  // 3. Calculate Values
  const { hsn_sac_code, rate_type, tax_rate, ...itemData } = invoiceItemData;
  const { quantity, rate, discount_type, discount_value } = itemData;

  const { amount, amountExcludingTax, itemDiscountAmount, itemNetAmount } = calculateInvoiceItemBase({
    quantity,
    rate,
    discount_type,
    discount_value,
    rate_type,
    tax_rate
  })
  
  // 4. Generate Insert Item Object
  const now = new Date().toISOString();
  
  const invoiceItem: NewInvoiceItem = {
    ...invoiceItemData,

    // Calculated Fields
    amount: amount,
    amount_excluding_tax: amountExcludingTax,
    discount_amount: itemDiscountAmount,

    // System Generated Fields
    id: Crypto.randomUUID(),
    business_id: businessInfo.code,
    invoice_id: invoiceId,
        
    created_at: now,
    updated_at: now,
    is_synced: false,
  };

  // Validate Invoice Item Insert Data
  const errors = validateInvoiceItemInsertData(invoiceItem);
  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid invoice item details.",
        fields: errors,
      },
    };
  }

  // 5. Prepare tax data
  let invoiceItemTax: NewInvoiceItemTax | null = null;

  if(invoice_type === 'taxable') {
    invoiceItemTax = {
      invoice_item_id: invoiceItem.id,
      hsn_sac_code: hsn_sac_code,
      rate_type: rate_type,
      tax_rate: tax_rate,
      created_at: now,
      updated_at: now,
      is_synced: false
    };

    // Validate tax data
    const taxErrors = validateInvoiceItemTax(invoiceItemTax);
    if (Object.keys(taxErrors).length > 0) {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid invoice item tax details.',
          fields: taxErrors,
        },
      };
    }
  }

  // 6. DB operation - Insert Invoice Item & Invoice Item Tax (when invoice type is taxable)
  try {
    await db.withExclusiveTransactionAsync(async (txn) => {
      await insertRow(txn, "invoice_items", invoiceItem);

      if (invoiceItemTax) {
        await insertRow(txn, "invoice_item_taxes", invoiceItemTax);
      }
    })

    return {
      success: true,
      data: invoiceItem 
    }

  } catch (error) {
    return { 
      success: false,
      error: {
        code: "DATABASE_ERROR",
        message: "Failed to add invoice item."
      }
    };
  }
}

// This updates the invoice item allocated invoice discount and total amount and also the invoice item tax columns
export const updateInvoiceItem = async () => {

}

// Update Invoice items on invoice isssuing
// export const updateInvoiceItems = async () => {
//   const items = []
//   // calculate invoice discount allocation - pass subtotal, item summary

//   try {
//     const db = await getDB();
//     const result = await db.withTransactionAsync(async () => {
//       for (const item of items) {
//         const res = await db.runAsync(
//           `
//           UPDATE invoice_items_new
//           SET
//             invoice_discount_amount = ?,
//             coupon_discount_amount = ?,
//             taxable_amount = ?,
//             cgst_amount = ?,
//             sgst_amount = ?,
//             igst_amount = ?,
//             cess_amount = ?,
//             total_amount = ?,
//             updated_at = ?
//           WHERE
//             id = ?
//             AND invoice_id = ?
//             AND business_id = ?;
//           `,
//           [...]
//         );

//         if (res.changes !== 1) {
//           throw new Error("Failed to update invoice item");
//         }
//       }
//     });
    
//   } catch (error) {
//     console.log(error)
//     throw error
//   }
//   // invoice discount amount
//   // coupon discount amount
//   // taxable amouunt
//   // cgst, sgst, igst, cess, total
//   // updated at
// }


// Delete Invoice Item
export const deleteInvoiceItem = async (
  invoiceItemId: string,
  invoiceId: string
) => {
  try {
    const db = await getDB();
    const res = await db.runAsync(
      `
      DELETE
      FROM invoice_items
      WHERE id = ?
      AND invoice_id = ?
      `,
      [invoiceItemId, invoiceId]
    )
    
    if (res.changes === 0) {
      return {
        success: false,
        error: {
          code: "NOT_FOUND_ERROR",
          message: "Item not found",
        },
      };
    }

    return {
      success: true,
      data: undefined,
    };

  } catch (error) {
    console.log(error)
    return { 
      success: false, 
      error: {
        code: "DATABASE_ERROR",
        message: "Failed to delete item."
      }
    };
  }
}

// Get Invoice Items
export const getInvoiceItems = async (
  invoiceId: string
): Promise<InvoiceItem[]> => {
  try {
    const db = await getDB();
    const res = db.getAllAsync<InvoiceItem>(
      `
      SELECT 
        i.*,
        mu.name AS measure_unit_name,
        mu.symbol AS measure_unit_symbol
      FROM invoice_items i
      LEFT JOIN measure_units mu
        ON mu.id = i.measure_unit_id
      WHERE invoice_id = ?
      `,
      [invoiceId]
    )

    return res;
  } catch (error) {
    console.log(error)
    throw error
  }
}

// Get the first 5 invoice items
export const getFirstFiveInvoiceItems = async (
  invoiceId: string
): Promise<InvoiceItem[]> => {
  try {
    const db = await getDB();

    const res = await db.getAllAsync<InvoiceItem>(
      `
      SELECT
        i.*,
        mu.name AS measure_unit_name,
        mu.symbol AS measure_unit_symbol
      FROM invoice_items i
      LEFT JOIN measure_units mu
        ON mu.id = i.measure_unit_id
      WHERE i.invoice_id = ?
      ORDER BY i.created_at ASC
      LIMIT 5
      `,
      [invoiceId]
    );

    return res;
  } catch (error) {
    console.log(error);
    throw error;
  }
};