import { InvoiceCustomerData } from "../../invoice-item/types";

export type CustomerValidationErrors = Partial<
  Record<keyof InvoiceCustomerData, string>
>;

export function validateCustomer(
  customer: InvoiceCustomerData,
): CustomerValidationErrors {
  const errors: CustomerValidationErrors = {};

  const {
    invoice_id,
    customer_id,
    bill_to_name,
    bill_to_phone,
    bill_to_address_line1,
    bill_to_address_line2,
    bill_to_city,
    bill_to_state_code,
    bill_to_pincode,
    bill_to_email,
    bill_to_gstin,
    is_shipping_same_as_billing,
    ship_to_name,
    ship_to_phone,
    ship_to_address_line1,
    ship_to_address_line2,
    ship_to_city,
    ship_to_state_code,
    ship_to_pincode,
    ship_to_email,
    ship_to_gstin,
    created_at,
    updated_at,
    is_synced
  } = customer
  
  // Invoice Id - Required
  if (!invoice_id) {
    errors.invoice_id = "Invoice ID is required.";
  }

  // Bill To Name - Required
  if (!bill_to_name) {
    errors.bill_to_name = "Billing Name is required.";
  }

  // Bill To Phone - Required
  if (!bill_to_phone) {
    errors.bill_to_phone = "Billing Phone is required.";
  }

  // Bill To Address Line1
  if (!bill_to_address_line1) {
    errors.bill_to_address_line1 = "Bill To Address Line1 is required.";
  }

  // Bill to City
  if (!bill_to_city) {
    errors.bill_to_city = "Bill to city is required.";
  }

  if (bill_to_state_code) {
    errors.bill_to_state_code = "Bill to state code is required.";
  }

  // Generated fields
  if (!created_at) {
    errors.created_at = "Created date is required.";
  }

  if (!updated_at) {
    errors.updated_at = "Updated date is required.";
  }

  // if(!customer.is_synced) {
  //   errors.is_synced = "Error with synced status."
  // }

  return errors;
}
