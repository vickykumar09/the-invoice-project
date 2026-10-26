import { FormField } from "@/form/types";
import { InvoiceItem, InvoiceItemTax } from "../../types/item"

export const INVOICE_ITEM_FORM_FIELDS: FormField<InvoiceItem>[] = [
  {
    key: 'type',
    label: 'Type',

    type: 'Selector',
    props: {
      options: [
        { id: 1, label: 'Product', value: 'product' },
        { id: 2, label: 'Service', value: 'service' }
      ]
    },
    
    constraints: {
      type: 'string',
      required: true,
      allowedValues: ['product', 'service']
    }
  },
  {
    key: 'name',
    label: 'Name',

    type: 'TextInput',
    props: {
      placeholder: 'Enter item name',
    },
    
    constraints: {
      type: 'string',
      required: true,
      minLength: 2,
      maxLength: 60,
    }
  },
  {
    key: 'description',
    label: 'Description',

    type: 'TextInput',
    props: {
      placeholder: 'Enter item description',
    },

    constraints: {
      type: 'string',
      required: false,
      minLength: 0,
      maxLength: 200,
    }
  },
  { 
    key: 'measure_unit_id',
    label: 'Measure Unit',
    
    type: 'StepPicker',
    props: {
      options_key: 'measureUnitOptions'
    },
    
    constraints: {
      type: 'string',
      required: true,
    }
  },
  { 
    key: 'rate',
    label: 'Rate',

    type: 'TextInput',
    props: {
      placeholder: '0.00',
      keyboardType: 'numeric',
    },
    
    constraints: {
      type: 'decimal',
      required: true,
      minValue: 0.01,
      maxValue: 10000000,
      maxLength: 10
    },
  },
  {
    key: 'quantity',
    label: 'Quantity',

    type: 'TextInput',
    props: {
      placeholder: 'e.g. 100',
      keyboardType: 'numeric',
    },
    
    constraints: {
      type: 'decimal',
      required: true,
      minLength: 1,
      maxLength: 8,
      minValue: 0.01,
      maxValue: 99999.99,
    }
  },
] as const;

// Invoice Item Discount Fields
export const INVOICE_ITEM_DISCOUNT_FIELDS: FormField<InvoiceItem>[] = [
  {
    key: 'discount_type',
    label: 'Discount Type',

    type: 'Selector',
    props: {
      options: [
        { id: 1, label: 'None', value: 'none' },
        { id: 2, label: 'Percentage', value: 'percentage' },
        { id: 2, label: 'Fixed', value: 'fixed' },
      ],
    },
    constraints: {
      type: 'string',
      required: false,
    }
  },
  { 
    key: 'discount_value',
    label: 'Discount Value',

    type: 'TextInput',
    props: {
      placeholder: '20.00',
      keyboardType: 'numeric'
    },

    constraints: {
      type: 'decimal',
      required: false,
      minLength: 1,
      maxLength: 8,
      minValue: 0,
    }
    // if discount type  is percentage then min is 0.00 and max is 99.99
    // if discount type  is fixed then 0 ≤ Discount ≤ Amount
  },
]


// Invoice Item Tax Fields
export const INVOICE_ITEM_TAX_FORM_FIELDS: FormField<InvoiceItemTax>[] = [
  { 
    key: 'hsn_sac_code',
    label: 'HSN / SAC Code',

    type: 'TextInput',
    props: {
      placeholder: 'e.g. 99831489',
      keyboardType: 'numeric',
    },

    constraints: {
      type: 'string',
      required: false,
      minLength: 4,
      maxLength: 8,
    }
  },
  {
    key: 'rate_type',
    label: 'Rate Type',

    type: 'Selector',
    props: {
      options: [
        { id: 1, label: 'Inclusive of all taxes', value: 'inclusive'},
        { id: 2, label: 'Exclusive of all taxes', value: 'exclusive'},
      ],
    },
    
    constraints: {
      type: 'string',
      required: true,
      allowedValues: ['inclusive', 'exclusive']
    }
  },
  { 
    key: 'tax_rate',
    label: 'Tax Rate (GST %)',
        
    type: 'Picker',
    props: {
      options_key: 'taxRateOptions'
    },
    
    constraints: {
      type: 'decimal',
      required: true,
    }
  }
] as const;


export const INVOICE_ITEM_GUIDELINES = [
  "Invoice Item type can be either product or service",
  "Quantity must be greater than zero.",
  "Rate must be zero or greater.",
  "Enter the HSN code for goods or SAC code for services, if applicable."
];




// # Invoice Item Guidelines

// ### 1. Item Details

// * Each invoice item must have a description, quantity, and rate.
// * Items can be products or services.
// * The item rate can be either tax-inclusive or tax-exclusive.
// * Item details must be saved with the invoice to preserve the original invoice data, even if the catalog item changes later.

// ### 2. Quantity and Rate

// * Quantity must be greater than zero.
// * Rate must be zero or greater.
// * Calculate the item amount as `Quantity × Rate`.
// * For tax-inclusive rates, extract the applicable tax from the amount.
// * For tax-exclusive rates, calculate tax on the amount after applicable discounts.

// ### 3. Item-Level Discount

// * Each item may have its own discount.
// * Support the discount types configured in the app, such as fixed amount or percentage.
// * The item discount must not exceed the item's gross amount.
// * Calculate the item net amount after deducting its item-level discount.

// ### 4. Invoice-Level Discount

// * An invoice may have an additional discount applied to the entire invoice.
// * The invoice-level discount must not exceed the eligible invoice subtotal.
// * For simple invoices (`none`) and bills of supply (`exempt`), calculate the final invoice total by deducting the invoice discount from the subtotal. Proportional allocation is not required solely to calculate the invoice total.
// * For taxable invoices (`taxable`), allocate the invoice-level discount proportionally among invoice items to calculate the appropriate taxable values.
// * Ensure the sum of allocated discounts equals the invoice-level discount, accounting for rounding.

// ### 5. Tax Calculation

// * Simple invoices (`none`) do not calculate GST.
// * Bills of supply (`exempt`) do not calculate GST on the exempt supplies they document.
// * Tax invoices (`taxable`) calculate applicable GST based on the item's tax rate and the invoice's place of supply.
// * Apply discounts before determining the applicable taxable value.
// * For tax-inclusive rates, extract tax from the discounted amount rather than adding tax again.
// * For tax-exclusive rates, add the calculated tax to the discounted taxable value.
// * Store item tax details separately from the main invoice item data when appropriate.

// ### 6. Monetary Precision

// * Store monetary values as integer paise wherever practical.
// * Avoid repeated rounding during intermediate calculations.
// * Round calculated tax amounts according to the app's defined rounding policy.
// * Ensure item totals, tax totals, discounts, and invoice totals remain consistent.

// ### 7. Invoice Item Data

// * Save a snapshot of relevant item information with each invoice item.
// * Do not rely on the current catalog record to reproduce a previously issued invoice.
// * Keep invoice item data separate from catalog item data.
// * Keep invoice-specific tax details separate from general item details where appropriate.

// ### 8. Validation

// * Require at least one invoice item before issuing an invoice.
// * Validate quantity, rate, and discount values before saving or issuing.
// * Prevent negative item amounts and invalid discount values.
// * Recalculate invoice totals whenever relevant item values or discounts change.
// * Verify that the sum of item amounts, applicable taxes, and adjustments matches the invoice total.
