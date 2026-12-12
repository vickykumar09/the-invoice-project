import type { SQLiteDatabase } from "expo-sqlite";
import { ITEM_SCHEMA } from "../schemas/catalog";
import {
  CREDIT_NOTE_ITEM_SCHEMA,
  CREDIT_NOTE_SCHEMA,
  DEBIT_NOTE_ITEM_SCHEMA,
  DEBIT_NOTE_SCHEMA,
  INVOICE_CUSTOMER_SCHEMA,
  INVOICE_ITEM_SCHEMA,
  INVOICE_ITEM_TAX_SCHEMA,
  INVOICE_PAYMENT_SCHEMA,
  INVOICE_REFUND_SCHMEA,
  INVOICE_SCHEMA,
  INVOICE_TAX_SCHEMA,
} from "../schemas/invoice";
import {
  MEASURE_UNIT_SCHEMA,
  PAYMENT_METHOD_SCHEMA,
  PLACE_OF_SUPPLY_SCHEMA,
  TAX_RATE_SCHEMA,
} from "../schemas/master";

export async function migration001(db: SQLiteDatabase) {
  await db.withTransactionAsync(async () => {
    // Master Tables
    await db.execAsync(PLACE_OF_SUPPLY_SCHEMA);
    await db.execAsync(MEASURE_UNIT_SCHEMA);
    await db.execAsync(TAX_RATE_SCHEMA);
    await db.execAsync(PAYMENT_METHOD_SCHEMA);

    // Catalog Tables
    await db.execAsync(ITEM_SCHEMA);

    // Invoice Tables
    await db.execAsync(INVOICE_SCHEMA);
    await db.execAsync(INVOICE_TAX_SCHEMA);
    await db.execAsync(INVOICE_CUSTOMER_SCHEMA);
    await db.execAsync(INVOICE_ITEM_SCHEMA);
    await db.execAsync(INVOICE_ITEM_TAX_SCHEMA);

    // Invoice Transaction Tables
    await db.execAsync(INVOICE_PAYMENT_SCHEMA);
    await db.execAsync(INVOICE_REFUND_SCHMEA);
    await db.execAsync(CREDIT_NOTE_SCHEMA);
    await db.execAsync(CREDIT_NOTE_ITEM_SCHEMA);
    await db.execAsync(DEBIT_NOTE_SCHEMA);
    await db.execAsync(DEBIT_NOTE_ITEM_SCHEMA);
  });
}
