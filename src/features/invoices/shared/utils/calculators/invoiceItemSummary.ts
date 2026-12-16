import { toPaise } from '@/utils/money/convert';
import { InvoiceItemSummaryParams } from '../../../invoice-item/types';
import { RateType, ValueType } from '@/types/shared';

/**
 * 
 * Tax Exclusive
 *  - Amount = Qty × Rate
 *  - Apply discount.
 *  - Taxable Value = Amount − Discount.
 *  - Calculate GST and CESS.
 *  - Total = Taxable Value + GST + CESS.
 * 
 * Tax Inclusive
 *  - Amount = Qty × Rate (includes tax).
 *  - Convert it to the taxable value first.
 *  - Apply the discount to the taxable value.
 *  - Calculate GST and CESS on the discounted taxable value.
 *  - Total = Taxable Value + GST + CESS. 
 */ 

/**
 * Extracts the tax-exclusive rate from a tax-inclusive rate.
 *
 * @param ratePaise Rate including tax, in paise.
 * @param taxRate GST rate (e.g. 18 for 18%).
 * @param cessRate Cess percentage, if applicable.
 * @returns Tax-exclusive rate in paise.
 */


/**
 * Flow
 * - Convert the original rate to paise
 * - Apply the item discount to the original rate
 * 
 * 
 */
type Props = {
  quantity: number,
  rate: number,
  discount_type: ValueType,
  discount_value: number,
  rate_type: RateType | null,
  tax_rate: number | null,
}

export function calculateInvoiceItemBase({
  quantity,
  rate,
  discount_type,
  discount_value,
  rate_type,
  tax_rate
} : Props) {
  // Convert Rate from rupees to Paise
  const originalRatePaise = toPaise(rate);

  // Amount
  const amount = quantity * originalRatePaise;
  
  // Amount Excluding Tax
  const taxRate = Number(tax_rate) ?? 0
  const ratePaise =
    (rate_type === 'inclusive' && taxRate > 0)
      ? Math.round((originalRatePaise * 100) / (100 + taxRate))
      : originalRatePaise;

  const amountExcludingTax = Math.round(quantity * ratePaise);
  
  // Calculate Item Discount Amount
  let itemDiscountAmount = 0;

  switch (discount_type) {
    case 'percentage':
      itemDiscountAmount = Math.round(amountExcludingTax * discount_value / 100)
      break;

    case 'fixed':
      itemDiscountAmount = toPaise(discount_value);
      break;
    
    case 'none':
      break;

    default:
      throw new Error(`Unsupported discount type: ${discount_type}`);
  }

  const itemNetAmount = amountExcludingTax - itemDiscountAmount;

  return {
    amount,
    amountExcludingTax,
    itemDiscountAmount,
    itemNetAmount,
  };
}

export function calculateInvoiceItemSummary({
  invoice_type,
  is_igst,
  quantity,
  rate,
  discount_type,
  discount_value,
  rate_type,
  tax_rate,
  allocatedInvoiceDiscount
}: InvoiceItemSummaryParams) {
  const {
    amount,
    amountExcludingTax,
    itemDiscountAmount,
    itemNetAmount
  } = calculateInvoiceItemBase({
    quantity,
    rate,
    discount_type,
    discount_value,
    rate_type,
    tax_rate
  })
  
  // Calculate Tax Rates & Tax Amounts
  let taxableAmount = 0;
  let cgstRate = 0, sgstRate = 0, igstRate = 0;
  let cgstAmount = 0, sgstAmount = 0, igstAmount = 0;

  console.log('invoice type', invoice_type)

  if(invoice_type === 'taxable' && tax_rate) {
    taxableAmount = Math.max(0, itemNetAmount - allocatedInvoiceDiscount);
    
    // Calculate Tax Rates & Amounts
    if (is_igst) {
      igstRate = tax_rate;
      igstAmount = Math.round(taxableAmount * tax_rate / 100);
    } else {
      cgstRate = tax_rate / 2;
      sgstRate = tax_rate / 2;
      cgstAmount = Math.round(taxableAmount * tax_rate / 200);
      sgstAmount = Math.round(taxableAmount * tax_rate / 200);
    }
  }

  const taxesTotal = cgstAmount + sgstAmount + igstAmount

  // Calculate Total Amount
  let totalAmount = itemNetAmount;
  if (taxableAmount > 0) {
    totalAmount = taxableAmount + taxesTotal
  }

  return {
    rate_type,
    amount,
    amountExcludingTax,
    discount_amount: itemDiscountAmount,
    invoice_discount_amount: allocatedInvoiceDiscount,
    taxable_amount: taxableAmount,
    cgst_rate: cgstRate,
    sgst_rate: sgstRate,
    igst_rate: igstRate,
    cgst_amount: cgstAmount,
    sgst_amount: sgstAmount,
    igst_amount: igstAmount,
    total_amount: totalAmount
  };
} 