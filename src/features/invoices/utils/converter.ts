import { ValueType } from "@/types/shared";
import { InvoiceRoundOffMode } from "../types/invoice";

/**
 * 
 * @param value - 
 * @returns 
 */

export function toRoundOffMode(
  value: string
): InvoiceRoundOffMode | null {
  if(value === 'up' || value === 'down') return value;
  
  return null;
}