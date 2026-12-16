import { FormValues } from "@/form/types";
import { InvoiceDetailsProps, InvoiceDiscount, InvoiceInfoProps, InvoiceRoundOff, InvoiceRoundOffMode } from "../types/invoice";

// Convert the invoice form values into the database type to be ready for insert
export function toInvoiceInsert(
  data: FormValues<InvoiceInfoProps & InvoiceDetailsProps>
): InvoiceInfoProps & InvoiceDetailsProps {
  const {
   invoice_date,
   place_of_supply,
   sales_channel,
   handled_by,
  } = data
  
  return {
    invoice_date: invoice_date,
    place_of_supply: place_of_supply,
    sales_channel: sales_channel,
    handled_by: handled_by,
  };
}