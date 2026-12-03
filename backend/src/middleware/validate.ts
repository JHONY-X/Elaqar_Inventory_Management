import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ValidationError } from "../errors/AppError";
export const validate =
  (
    schema: ZodType,
    target: "body" | "query" | "params" = "body",
  ): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success)
      return next(
        new ValidationError("Invalid request", result.error.flatten()),
      );
    res.locals.validated ??= {};
    res.locals.validated[target] = result.data;
    next();
  };
