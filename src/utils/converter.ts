import { ItemType, RateType, ValueType } from "@/types/shared";

export function toNumber(
  value: string
): number {
  return Number(value)
}

export function toItemType(
  value: string
): ItemType {
  if (value === "product" || value === "service") {
    return value;
  }

  throw new Error(`Invalid item type: ${value}`);
}

export function toRateType(
  value: string
): RateType {
  if (value === "inclusive" || value === "exclusive") {
    return value;
  }

  throw new Error(`Invalid rate type: ${value}`);
}

export function toValueType(
  value: string
): ValueType {
  if (value === "none" || value === "percentage" || value === "fixed") {
    return value;
  }

  throw new Error(`Invalid rate type: ${value}`);
}
