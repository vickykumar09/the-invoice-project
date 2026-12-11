import { FormErrors } from "@/form/types";

// Defines whether an item is a product or service.
export type ItemType = 
  | 'product' 
  | 'service'

// Defines whether the rate includes or excludes tax.
export type RateType = 
  | 'inclusive'
  | 'exclusive'

// Defines the type of discount value.
export type ValueType =
  | 'none'
  | 'fixed' 
  | 'percentage'

type CustomerActivity = {
  id: string;
  customer_id: string;

  type: string;
  actor: 'business' | 'customer' | 'system';

  title: string;
  created_at: string;
  entity_id: string;
};

export type BreadCrumb = {
  id: number;
  label: string;
}


export type ValidationResult = {
  isValid: boolean;
  value?: number;
  error?: string;
};

// Defines a standardized result structure for successful actions and errors.
type ActionError<T> = { 
  code: "DATABASE_ERROR" | "NOT_FOUND_ERROR" | "VALIDATION_ERROR";
  message: string;
  fields?: FormErrors<T>; 
}; 

export type Result<T> = 
  | { success: true; data: T; }
  | { success: false; error: ActionError<T>; };
