import { supabase } from "@/libs/api/supabase";

// Add items to invoice
export const addInvoiceItem = async (invoiceId: string) => {
  try {
    const { data: items, error: itemsError } = await supabase

      .from("invoice_items")
      .insert([
        {
          invoice_id: invoiceId,
          product_id: "04d4e1ce-81db-4511-81a9-a752debe0032",
          unit_price: 500,
          quantity: 2,
          discount: 100,
        },
      ])
      .select();
    console.log(items, itemsError);
  } catch (error) {
    console.log(error);
  }
};