import { FormValues } from "@/form/types";
import { InvoiceItem, InvoiceItemFormData } from "../../types/item";
import { toItemType, toValueType } from "@/utils/converter";
import { toPaise } from "@/utils/money/convert";

// Convert the invoice item form values into the database type to be ready for insert
export function toInvoiceItemInsert(
  data: FormValues<InvoiceItem>
): InvoiceItemFormData  {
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
