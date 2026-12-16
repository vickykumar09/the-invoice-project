import { Alert } from "react-native";
import { supabase } from "@/libs/api/supabase";
import { Invoice, InvoiceTax } from "../../types/invoice";
import { InvoiceCustomerData } from "../../invoice-item/types";
import { InvoiceItem, InvoiceItemTax } from "../../invoice-item/types";

// Fetch all invoices associated with this business
export const fetchAllInvoices = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from("invoices")
      .select("*, invoice_items (*)")
      .eq("business_id", id);

    console.log(data, data?.length, error);

    // Check for error
    if (error) {
      Alert.alert("❌ Error", error.message);
      return;
    }

    // Check for data existence
    if (!data || data.length === 0) {
      Alert.alert("⚠️ Not Found", "No data found.");
      return;
    }

    // setInvoices((prev) => [...prev, ...data]);
    Alert.alert("✅ Success");
    return;
  } catch (error) {
    console.log("error", error);
    Alert.alert("🚨 Something Error Occurred");
  }
};

// Fetch an invoice data
export const fetchInvoice = async () => {
  return;
};


/**
 * Inserts a newly issued invoice and its associated records into the database,
 * including invoice items, customer details, and applicable tax details.
 */
// Use a transaction here.
export const insertInvoice = async (
  invoiceId: string,
  invoice: Invoice,
  invoiceTax: InvoiceTax,
  invoiceCustomer: InvoiceCustomerData,
  invoiceItem: InvoiceItem,
  invoiceItemTax: InvoiceItemTax
) => {

  /**
   * Some Validations to do
   * 
   * 1. Authenticated used owns the business.id
   * 2. Invoice ID is unique.
   * 3. Child records reference the correct invoice.
   * 4. Database constraints are satisfied.
   * 5. All insertions succeed or roll back together.
   * 
   * - First upload invoice to supabase
   * on success id is returned use that id in all other table fillings
   * 
   */

  try {
    const { data: invoice, error } = await supabase
      .from("invoices")
      .insert([
        {
          invoice_type: "with tax",
          customer_id: "1fe06168-1f6c-40f8-8a7a-4628763f2ea0",
        },
      ])
      .select()
      .single();

    console.log(invoice, error);
    if (invoice) {
      // setInvoiceId(invoice.id);
    }
  } catch (error) {
    console.log(error);
    Alert.alert("error");
  }
};


