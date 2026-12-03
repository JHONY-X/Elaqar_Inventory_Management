import type { RequestHandler } from "express";
import { z } from "zod";
import * as service from "../services/categories.service";
export const categoryIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});
export const categoryBodySchema = z.object({
  name: z.string().trim().min(1).max(100),
});
export const list: RequestHandler = async (_req, res, next) => {
  try {
    res.json(await service.listCategories());
  } catch (e) {
    next(e);
  }
};
export const get: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.getCategory(Number(req.params.id)));
  } catch (e) {
    next(e);
  }
};
export const create: RequestHandler = async (_req, res, next) => {
  try {
    res
      .status(201)
      .json(await service.createCategory(res.locals.validated.body.name));
  } catch (e) {
    next(e);
  }
};
export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json(
      await service.updateCategory(
        Number(req.params.id),
        res.locals.validated.body.name,
      ),
    );
  } catch (e) {
    next(e);
  }
};
export const remove: RequestHandler = async (req, res, next) => {
  try {
    await service.deleteCategory(Number(req.params.id));
    res.status(204).end();
  } catch (e) {
    next(e);
  }
};
