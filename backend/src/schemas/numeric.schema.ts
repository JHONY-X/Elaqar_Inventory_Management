import { z } from "zod";

function decimalNumberSchema(places: number, max: number, minimum: number) {
  const decimalPattern = new RegExp(`^\\d+(?:\\.\\d{1,${places}})?$`);

  return z.preprocess(
    (value) => (typeof value === "number" ? String(value) : value),
    z
      .string()
      .regex(
        decimalPattern,
        `Must be a finite number with at most ${places} decimal places`,
      )
      .transform(Number)
      .pipe(z.number().finite().min(minimum).max(max)),
  );
}

export const itemQuantitySchema = decimalNumberSchema(3, 999999.999, 0);
export const movementQuantitySchema = decimalNumberSchema(
  3,
  999999.999,
  Number.MIN_VALUE,
);
export const minStockSchema = decimalNumberSchema(3, 999999.999, 0);
export const unitCostSchema = decimalNumberSchema(2, 999999.99, 0);
