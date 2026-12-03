import { z } from "zod";
import {
  itemQuantitySchema,
  minStockSchema,
  unitCostSchema,
} from "./numeric.schema";
const positiveId = z.coerce.number().int().positive();
export const itemIdSchema = z.object({ id: positiveId });
export const itemQuerySchema = z
  .object({
    search: z.string().optional(),
    categoryId: z.coerce.number().int().positive().optional(),
    stock: z.enum(["all", "in_stock", "low", "out"]).default("all"),
  })
  .strict();
export const createItemSchema = z
  .object({
    name: z.string().trim().min(1).max(160),
    categoryId: positiveId,
    unit: z.string().trim().min(1).max(40),
    quantity: itemQuantitySchema.default(0),
    minStock: minStockSchema.default(0),
    unitCost: unitCostSchema,
  })
  .strict();
export const updateItemSchema = z
  .object({
    name: z.string().trim().min(1).max(160),
    categoryId: positiveId,
    unit: z.string().trim().min(1).max(40),
    minStock: minStockSchema,
    unitCost: unitCostSchema,
  })
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required",
  );
export type ItemInput = z.infer<typeof createItemSchema>;
