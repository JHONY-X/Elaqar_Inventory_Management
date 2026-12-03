import type { RequestHandler } from "express";
import { getDashboard } from "../services/dashboard.service";
export const get: RequestHandler = async (_req, res, next) => {
  try {
    res.json(await getDashboard());
  } catch (e) {
    next(e);
  }
};
