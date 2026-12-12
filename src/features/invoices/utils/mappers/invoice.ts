import { normalizeBooleanString } from "@/form/utils/normalize";
import { FormValues } from "@/form/types";
import { InvoiceDetailsProps, InvoiceDiscount, InvoiceInfoProps, InvoiceRoundOff, InvoiceRoundOffMode } from "../types/invoice";
import { InvoiceCustomerForm } from "../types/customer";
import { toRoundOffMode } from "./converter";
import { toPaise } from "@/utils/money/convert";
import { InvoiceItem, InvoiceItemForm } from "../types/item";
import { toItemType } from "@/utils/converter";
import { toValueType } from "@/utils/converter";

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

// Convert the invoice item form values into the database type to be ready for insert
export function toInvoiceItemInsert(
  data: FormValues<InvoiceItem>
): InvoiceItemForm  {
  const {
    item_id,
    type,
    name,
    description,
    measure_unit_id,
    rate,
    quantity,
    discount_type,
    discount_value,
  } = data

  return {
    item_id: item_id,
    type: toItemType(type),
    name: name,
    description: description,
    measure_unit_id: Number(measure_unit_id),
    rate: toPaise(rate),
    quantity: Number(quantity),
    discount_type: toValueType(discount_type),
    discount_value: Number(discount_value)
  };
}