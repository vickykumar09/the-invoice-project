import { FormValues } from "@/form/types";
import { InvoiceCustomerForm } from "../../invoice-item/types";
import { normalizeBooleanString } from "@/form/utils/normalize";

// Convert the invoice customer form values into the database type to be ready for insert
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