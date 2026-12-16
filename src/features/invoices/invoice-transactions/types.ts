export type InvoiceChildEntity = {
  id: string;
  business_id: string;
  invoice_id: string;
};

export type InvoiceMetaEntity = {
  created_at: string;
  updated_at: string;
  is_synced: boolean;
};


export type PaymentMethods =
  | 'cash'
  | 'upi'
  | 'card'
  | 'bank transfer'
  | 'cheque'
  | 'demand draft'
  | 'voucher'
  | 'credit_note'
  | 'other'

export type PaymentStatus = 
  | 'PENDING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED'
  | 'CANCELLED'

export type RefundStatus =
  | "pending"
  | "processed"
  | "failed"
  | "cancelled";


export type InvoicePayment = 
  InvoiceChildEntity &
  InvoiceMetaEntity & {
  paid_at: string;
  amount: number;
  method: PaymentMethods;
  transaction_reference?: string | null
  notes?: string | null
  status: PaymentStatus
}

export type InvoiceRefund = 
  InvoiceChildEntity & {
}

export type InvoiceCreditNote = 
  InvoiceChildEntity & {
  credit_note_no: string
  reason?: string | null
  subtotal: number
  tax_amount: number
  total: number
  status:
    | 'DRAFT'
    | 'ISSUED'
    | 'VOID'

  created_at: string
}

export type InvoiceCreditNoteItem = 
  InvoiceChildEntity & {
  credit_note_id: number
  invoice_item_id: number
  qty: number
  reason?: string | null
  created_at: string
}

export type InvoiceDebitNote = 
  InvoiceChildEntity & {
}

export type InvoiceDebitNoteItem = 
  InvoiceChildEntity & {
}