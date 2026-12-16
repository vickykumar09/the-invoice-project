/**
 *
 * A tables.ts file is a clean, centralized place to store all your CREATE TABLE statements, separate from the migration logic.
 * It keeps your project organized and readable.
 * You then import these table definitions inside migrations.ts.
 */

/**
 * My final recommendation:
 *  - Catalog item    Invoice	Tax invoice	Bill of supply
 *  - Taxable item	  Allow   Allow	      Restrict
 *  - Exempt item	    Allow   Allow	      Allow
 *  - No tax details	Allow	  Allow, require classification	Allow, require classification
 */

export const INVOICE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,

    invoice_type TEXT NOT NULL
      CHECK(invoice_type IN ('none', 'taxable', 'exempt')),
    is_igst INTEGER NOT NULL
      CHECK (is_igst IN (0, 1)),

    invoice_number TEXT,
    invoice_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft'
      CHECK(status IN ('draft', 'issued', 'cancelled')),
    payment_status TEXT NOT NULL DEFAULT 'unpaid' 
      CHECK(payment_status IN ('unpaid', 'partially_paid', 'paid')),

    place_of_supply TEXT NOT NULL,
    sales_channel TEXT NOT NULL,
    handled_by TEXT NOT NULL,
    
    subtotal INTEGER NOT NULL DEFAULT 0
      CHECK(subtotal >= 0),
    item_discounts_total INTEGER NOT NULL DEFAULT 0,

    invoice_discount_type TEXT NOT NULL DEFAULT 'none'
      CHECK(invoice_discount_type IN ('none', 'percentage', 'fixed')),
    invoice_discount_value INTEGER NOT NULL DEFAULT 0,
    invoice_discount_amount INTEGER NOT NULL DEFAULT 0,

    round_off_mode TEXT NOT NULL DEFAULT 'none'
      CHECK(round_off_mode IN ('none', 'up', 'down')),
    round_off_amount INTEGER NOT NULL DEFAULT 0,

    grand_total INTEGER NOT NULL DEFAULT 0
      CHECK(grand_total >= 0),
    paid_total INTEGER NOT NULL DEFAULT 0,
      
    payment_due_date TEXT,
    internal_note TEXT,
    
    created_at TEXT NOT NULL,
    issued_at TEXT,
    cancelled_at TEXT,
    updated_at TEXT NOT NULL,

    is_synced INTEGER NOT NULL DEFAULT 0
      CHECK (is_synced IN (0, 1)),

    -- TABLE CONSTRAINTS
    UNIQUE(business_id, invoice_number),

    -- Ensures total item discounts do not exceed the subtotal.
    CHECK (
      item_discounts_total >= 0
      AND item_discounts_total <= subtotal
    ),

    -- Ensures invoice discount type, value, and amount remain consistent.
    CHECK (
      invoice_discount_value >= 0
      AND invoice_discount_amount >= 0
      AND invoice_discount_amount <= subtotal - item_discounts_total
      AND (
        (
          invoice_discount_type = 'none'
          AND invoice_discount_value = 0
          AND invoice_discount_amount = 0
        )
        OR
        (
          invoice_discount_type = 'percentage'
          AND invoice_discount_value <= 10000
        )
        OR
        (
          invoice_discount_type = 'fixed'
        )
      )
    ),
    
    -- Ensures invoice round-off mode and amount remain consistent.
    CHECK(
      round_off_amount >= 0
      AND (
        (round_off_mode = 'none' AND round_off_amount = 0)
        OR
        (round_off_mode IN ('up', 'down'))
      )
    ),

    -- Ensures paid total, grand total and payment status remain consistent.
    CHECK (
      paid_total >= 0
      AND paid_total <= grand_total
      AND (
        status = 'draft'
        OR grand_total > 0
        OR payment_status = 'paid'
      )
      AND (
        status != 'draft'
        OR (payment_status = 'unpaid' AND paid_total = 0)
      )
      AND (
        (payment_status = 'unpaid' AND paid_total = 0)
        OR
        (
          payment_status = 'partially_paid'
          AND paid_total > 0
          AND paid_total < grand_total
        )
        OR
        (payment_status = 'paid')
      )
    ),

    -- Ensures invoice status and lifecycle timestamps remain consistent.
    CHECK (
      (status = 'draft' AND issued_at IS NULL AND cancelled_at IS NULL)
      OR
      (status = 'issued' AND issued_at IS NOT NULL AND cancelled_at IS NULL)
      OR
      (
        status = 'cancelled'
        AND issued_at IS NOT NULL
        AND cancelled_at IS NOT NULL
        AND payment_status = 'unpaid'
        AND paid_total = 0
      )
    )
  );
`;

export const INVOICE_TAX_SCHEMA = `
  CREATE TABLE IF NOT EXISTS invoice_tax (
    invoice_id TEXT PRIMARY KEY,

    taxable_total INTEGER NOT NULL DEFAULT 0
      CHECK(taxable_total >= 0),
    cgst_total INTEGER NOT NULL DEFAULT 0
      CHECK(cgst_total >= 0),
    sgst_total INTEGER NOT NULL DEFAULT 0
      CHECK(sgst_total >= 0),
    igst_total INTEGER NOT NULL DEFAULT 0
      CHECK(igst_total >= 0),

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    is_synced INTEGER NOT NULL DEFAULT 0
      CHECK (is_synced IN (0, 1)),

    -- Ensures IGST and CGST/SGST cannot coexist.
    CHECK (
      igst_total = 0
      OR (cgst_total = 0 AND sgst_total = 0)
    ),

    -- FOREIGN KEY CONSTRAINTS
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
  );
`;

export const INVOICE_CUSTOMER_SCHEMA = `
  CREATE TABLE IF NOT EXISTS invoice_customer (
    invoice_id TEXT PRIMARY KEY,
    customer_id TEXT,

    bill_to_name TEXT NOT NULL,
    bill_to_address_line1 TEXT NOT NULL,
    bill_to_address_line2 TEXT,
    bill_to_city TEXT NOT NULL,
    bill_to_state_code TEXT NOT NULL,
    bill_to_pincode TEXT,
    bill_to_phone TEXT NOT NULL,
    bill_to_email TEXT,
    bill_to_gstin TEXT,
    
    is_shipping_same_as_billing INTEGER NOT NULL DEFAULT 1 
      CHECK (is_shipping_same_as_billing IN (0, 1)),
    
    ship_to_name TEXT,
    ship_to_address_line1 TEXT,
    ship_to_address_line2 TEXT,
    ship_to_city TEXT,
    ship_to_state_code TEXT,
    ship_to_pincode TEXT,
    ship_to_phone TEXT,
    ship_to_email TEXT,
    ship_to_gstin TEXT,

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    is_synced INTEGER NOT NULL DEFAULT 0 
      CHECK (is_synced IN (0, 1)),

    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
  );
`;

export const INVOICE_ITEM_SCHEMA = `
  CREATE TABLE IF NOT EXISTS invoice_items (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    invoice_id TEXT NOT NULL,

    item_id TEXT,
    type TEXT NOT NULL
      CHECK (type IN ('product', 'service')),
    name TEXT NOT NULL,
    description TEXT,
    measure_unit_id INTEGER NOT NULL,
    rate INTEGER NOT NULL
      CHECK (rate >= 1 AND rate <= 1000000000),
    
    quantity REAL NOT NULL
      CHECK (quantity > 0),

    amount INTEGER NOT NULL DEFAULT 0
      CHECK (amount >= 0),
    amount_excluding_tax INTEGER NOT NULL DEFAULT 0
      CHECK (amount_excluding_tax >= 0),

    discount_type TEXT NOT NULL
      CHECK (discount_type IN ('none', 'fixed', 'percentage')),
    discount_value REAL NOT NULL DEFAULT 0
      CHECK (discount_value >= 0),
    discount_amount INTEGER NOT NULL DEFAULT 0
      CHECK (discount_amount >= 0),

    allocated_invoice_discount_amount INTEGER NOT NULL DEFAULT 0
      CHECK (allocated_invoice_discount_amount >= 0),
    total_amount INTEGER NOT NULL DEFAULT 0
      CHECK (total_amount >= 0),

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    
    is_synced INTEGER NOT NULL DEFAULT 0
      CHECK (is_synced IN (0, 1)),
    
    -- FOREIGN CONSTRAINTS
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    FOREIGN KEY (item_id) REFERENCE items(id)
    FOREIGN KEY (measure_unit_id) REFERENCES measure_units(id)
  );
`;

export const INVOICE_ITEM_TAX_SCHEMA = `
  CREATE TABLE invoice_item_tax (
    invoice_item_id TEXT PRIMARY KEY,

    hsn_sac_code TEXT,
    rate_type TEXT NOT NULL
      CHECK (rate_type IN ('inclusive', 'exclusive')),
    tax_rate REAL NOT NULL
      CHECK (
        tax_rate = -1
        OR (tax_rate >= 0 AND tax_rate <= 100)
      ),
    
    taxable_amount INTEGER NOT NULL DEFAULT 0,
      
    cgst_rate REAL NOT NULL DEFAULT 0
      CHECK (cgst_rate >= 0 AND cgst_rate <= 100),
    cgst_amount INTEGER NOT NULL DEFAULT 0,
      
    sgst_rate REAL NOT NULL DEFAULT 0
      CHECK (sgst_rate >= 0 AND sgst_rate <= 100),
    sgst_amount INTEGER NOT NULL DEFAULT 0,
      
    igst_rate REAL NOT NULL DEFAULT 0
      CHECK (igst_rate >= 0 AND igst_rate <= 100),
    igst_amount INTEGER NOT NULL DEFAULT 0,
      
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    is_synced INTEGER NOT NULL DEFAULT 0
      CHECK (is_synced IN (0, 1)),

    FOREIGN KEY (invoice_item_id) REFERENCES invoice_items(id) ON DELETE CASCADE
  );
`;

/**
 * INVOICE TRANSACTIONS - Payments, credit notes, debit notes & refunds.
 */

export const INVOICE_PAYMENT_SCHEMA = `
  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    invoice_id TEXT NOT NULL,

    paid_at TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK(amount > 0),
    method TEXT NOT NULL
      CHECK(method IN (
        'cash',
        'upi',
        'card',
        'bank_transfer',
        'cheque',
        'demand draft',
        'voucher',
        'credit_note',
        'other'
      )),
    transaction_reference TEXT,
    notes TEXT,

    status TEXT NOT NULL DEFAULT 'completed'
      CHECK(status IN (
        'pending',
        'completed',
        'failed',
        'cancelled',
        'refunded'
      )),

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    is_synced INTEGER NOT NULL DEFAULT 0
      CHECK (is_synced IN (0, 1)),

    FOREIGN KEY (invoice_id) REFERENCES invoices(id)
  );
`;

export const CREDIT_NOTE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS credit_notes (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    invoice_id TEXT NOT NULL,
    credit_note_number TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'draft',
    
    subtotal REAL NOT NULL,
    
    item_discount_amount
    invoice_discount_amount
    coupon_discount_amount

    tax REAL NOT NULL,
    total REAL NOT NULL,

    reason_code TEXT,
    reason_notes TEXT,

    refunded_amount REAL DEFAULT 0,
    used_amount REAL DEFAULT 0,
    remaining_amount REAL DEFAULT,
    
    issue_date TEXT NOT NULL
  );
`;

export const CREDIT_NOTE_ITEM_SCHEMA = `
  CREATE TABLE credit_note_items (
    id TEXT PRIMARY KEY,
    credit_note_id TEXT NOT NULL,
    invoice_item_id TEXT NOT NULL,

    description TEXT NOT NULL,

    credited_quantity REAL NOT NULL,
    unit_price REAL NOT NULL,
    tax_rate REAL DEFAULT 0,

    subtotal REAL NOT NULL,
    tax_amount REAL NOT NULL,
    total REAL NOT NULL,

    created_at INTEGER NOT NULL,

    FOREIGN KEY (credit_note_id)
      REFERENCES credit_notes(id),
      
      FOREIGN KEY (invoice_item_id)
      REFERENCES invoice_items(id)
  );
`;

export const INVOICE_REFUND_SCHMEA = `
  CREATE TABLE IF NOT EXISTS refunds (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    invoice_id TEXT NOT NULL,
    credit_note_id TEXT,

    amount INTEGER NOT NULL
      CHECK (amount > 0),

    method TEXT NOT NULL
      CHECK (method IN ('cash', 'upi', 'card', 'cheque', 'demand_draft', 'bank_transfer')),
    
    reference_id TEXT,
    reason TEXT,
    notes TEXT,
    
    status TEXT NOT NULL CHECK (
      status IN ('pending', 'processed', 'failed', 'cancelled')
    ),
      
    processsed_at TEXT NOT NULL,

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    is_synced INTEGER NOT NULL DEFAULT 0
      CHECK (is_synced IN (0, 1)),

    FOREIGN KEY (invoice_id) REFERENCES invoices(id),
    FOREIGN KEY (credit_note_id) REFERENCES credit_notes(id)
  );
`;

export const INVOICE_PAYMENT_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_invoice_payments_invoice_id
  ON invoice_payments(invoice_id);
`;

/**
 * NEXT PHASES
 *  - Invoice Debit Notes
 *  - Invoice Dispatch
 *  - Invoice History
 *  - Invoice Feedback (Customer Experience)
 *  - Overall payments, debit notes, credit notes, refunds pages.
 *  - Promotions : Coupons & Vouchers.
 */

export const DEBIT_NOTE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS debit_notes (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    invoice_id TEXT NOT NULL,
    debit_note_number TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'draft',

    subtotal REAL NOT NULL,

    item_discount_amount
    invoice_discount_amount
    coupon_discount_amount

    tax REAL NOT NULL,
    total REAL NOT NULL,

    reason_code TEXT,
    reason_notes TEXT,

    refunded_amount REAL DEFAULT 0,
    used_amount REAL DEFAULT 0,
    remaining_amount REAL DEFAULT,
    
    issue_date TEXT NOT NULL
  );
`;

export const DEBIT_NOTE_ITEM_SCHEMA = `
  CREATE TABLE IF NOT EXISTS debit_note_items (
    id TEXT PRIMARY KEY,
    debit_note_id TEXT NOT NULL,
    invoice_item_id TEXT NOT NULL,

    description TEXT NOT NULL,

    credited_quantity REAL NOT NULL,
    unit_price REAL NOT NULL,
    tax_rate REAL DEFAULT 0,

    subtotal REAL NOT NULL,
    tax_amount REAL NOT NULL,
    total REAL NOT NULL,

    created_at INTEGER NOT NULL,

    FOREIGN KEY (credit_note_id)
      REFERENCES credit_notes(id),

    FOREIGN KEY (invoice_item_id)
      REFERENCES invoice_items(id)
  );
`;

export const INVOICE_FEEDBACK_SCHEMA = `
  CREATE TABLE IF NOT EXISTS invoice_feedback (
    invoice_id TEXT PRIMARY KEY,
    rating INTEGER NOT NULL
      CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,

    created_at TEXT NOT NULL,

    FOREIGN KEY (invoice_id)
      REFERENCES invoices(id)
  )
`;

export const INVOICE_DISPATCH_SCHEMA = `
  CREATE TABLE IF NOT EXISTS invoice_dispatch (
    invoice_id TEXT PRIMARY KEY,

    transport_mode TEXT CHECK(
      transport_mode IN (
        'road',
        'rail',
        'air',
        'sea',
        'courier',
        'other'
      )
    ),

    transporter_name TEXT,
    vehicle_number TEXT,
    transport_document_number TEXT,
    eway_bill_number TEXT,

    dispatch_date TEXT,
    expected_delivery_date TEXT,

    remarks TEXT,

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    
    is_synced INTEGER DEFAULT 0
      CHECK (is_synced IN (0, 1)),

    FOREIGN KEY (invoice_id)
      REFERENCES invoices(id)
  )


  CREATE TABLE invoice_dispatch (
    invoice_id TEXT PRIMARY KEY
        REFERENCES invoices(id)
        ON DELETE CASCADE,

    dispatch_date TEXT,
    dispatch_document_number TEXT,
    dispatch_document_date TEXT,
    dispatch_from TEXT,

    transporter_name TEXT,
    transporter_gstin TEXT,
    transport_document_number TEXT,
    transport_document_date TEXT,
    vehicle_number TEXT,

    transport_mode TEXT
        CHECK (
            transport_mode IS NULL
            OR transport_mode IN (
                'road',
                'rail',
                'air',
                'ship',
                'other'
            )
        ),

    distance_km INTEGER
        CHECK (
            distance_km IS NULL
            OR distance_km >= 0
        ),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_synced INTEGER NOT NULL DEFAULT 0
        CHECK (is_synced IN (0, 1))
);
`;

export const INVOICE_ACTIVITY_SCHEMA = `
  CREATE TABLE IF NOT EXISTS invoice_activities (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    invoice_id TEXT NOT NULL,

    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,

    created_at TEXT NOT NULL
  )
`;


// In future to add "discount_scope" which can take "line" & "per_unit" as its values.
// It defines whether to apply discount on tax-exclusive rate or amount

/**
 * Coupon Schema
 * 
 * coupon_id TEXT,
 * coupon_code TEXT,
 * coupon_discount_type TEXT
 *  CHECK(coupon_discount_type IN ('percentage', 'fixed')),
 * coupon_discount_value INTEGER NOT NULL DEFAULT 0,
 * coupon_discount_amount INTEGER NOT NULL DEFAULT 0,
 */

// function resolveOrder(tables) {
//   const visited = new Set();
//   const result = [];

//   function visit(name) {
//     if (visited.has(name)) return;

//     const table = tables[name];

//     for (const dep of table.dependsOn) {
//       visit(dep);
//     }

//     visited.add(name);
//     result.push(name);
//   }

//   Object.keys(tables).forEach(visit);

//   return result;
// }

// const orderedTables = resolveOrder(TABLES);

// for (const name of orderedTables) {
//   await db.execAsync(TABLES[name].sql);
// }