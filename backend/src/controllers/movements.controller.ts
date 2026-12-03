import type { RequestHandler } from "express";
import { recordMovement } from "../services/stock.service";
import { listMovements } from "../services/movements.service";
export const create: RequestHandler = async (_req, res, next) => {
  try {
    res.status(201).json(await recordMovement(res.locals.validated.body));
  } catch (e) {
    next(e);
  }
};
export const list: RequestHandler = async (_req, res, next) => {
  try {
    res.json(await listMovements(res.locals.validated.query));
  } catch (e) {
    next(e);
  }
};
