import { z } from "zod";
import { movementQuantitySchema } from "./numeric.schema";
export const movementBodySchema = z.object({
  itemId: z.coerce.number().int().positive(),
  type: z.enum(["IN", "OUT"]),
  quantity: movementQuantitySchema,
  reason: z.string().trim().min(1).max(300),
});
export const movementQuerySchema = z.object({
  itemId: z.coerce.number().int().positive().optional(),
  type: z.enum(["IN", "OUT"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});
export type MovementInput = z.infer<typeof movementBodySchema>;
