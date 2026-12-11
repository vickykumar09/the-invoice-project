import { normalizeBooleanString } from "@/form/utils/normalize";
import { FormValues } from "@/form/types";
import { InvoiceDetailsProps, InvoiceDiscount, InvoiceInfoProps, InvoiceRoundOff, InvoiceRoundOffMode } from "../types/invoice";
import { InvoiceCustomerForm } from "../types/customer";
import { toRoundOffMode, toValueType } from "./converter";
import { toPaise } from "@/utils/money/convert";
import { InvoiceItem } from "../types/item";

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

export function toInvoiceItemInsert(
  data: FormValues<InvoiceItem>
): InvoiceItem  {

  return {
    invoice_date: invoice_date,
    place_of_supply: place_of_supply,
    sales_channel: sales_channel,
    handled_by: handled_by,
  };
}

export function toInvoiceCustomerInsert(
  data: FormValues<InvoiceCustomerForm>
): InvoiceCustomerForm {
  const isShippingSame = normalizeBooleanString(
    data.is_shipping_same_as_billing
  );

  return {
    ...data,
    is_shipping_same_as_billing: isShippingSame,

    ...(isShippingSame && {
      ship_to_name: null,
      ship_to_address_line1: null,
      ship_to_address_line2: null,
      ship_to_city: null,
      ship_to_state_code: null,
      ship_to_pincode: null,
      ship_to_phone: null,
      ship_to_email: null,
      ship_to_gstin: null,
    }),
  };
}


// Convert the invoice disocunt form values into the database type to be ready for insert
export function toInvoiceDiscountInsert(
  data: FormValues<InvoiceDiscount>
): InvoiceDiscount {
  const {
    invoice_discount_type,
    invoice_discount_value,
    invoice_discount_amount
  } = data

  const res = {
    invoice_discount_type: toValueType(invoice_discount_type),
    invoice_discount_value: Number(invoice_discount_value),
    invoice_discount_amount: toPaise(Number(invoice_discount_amount))
  }

  return res;
}

// Convert the invoice round off form values into the database type to be ready for insert
export function toInvoiceRoundOffInsert(
  data: FormValues<InvoiceRoundOff>
): InvoiceRoundOff {
  const {
    round_off_mode
  } = data

  const res = {
    round_off_mode: toRoundOffMode(round_off_mode)
  }

  return res;
}