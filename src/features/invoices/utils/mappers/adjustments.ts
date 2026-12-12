import { FormValues } from "@/form/types";
import { InvoiceDiscountProps, InvoiceRoundOffMode, InvoiceRoundOffProps } from "../../types/invoice";
import { toRoundOffMode, toValueType } from "@/utils/converter";
import { toPaise } from "@/utils/money/convert";

// Convert the invoice round off form values into the database type to be ready for insert
export function toInvoiceRoundOffInsert(
  data: FormValues<InvoiceRoundOffProps>
): InvoiceRoundOffProps {
  const {
    round_off_mode
  } = data

  const res = {
    round_off_mode: toRoundOffMode(round_off_mode)
  }

  return res;
}