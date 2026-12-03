import type { RequestHandler } from "express";
import * as service from "../services/items.service";
export const list: RequestHandler = async (_req, res, next) => {
  try {
    res.json(await service.listItems(res.locals.validated.query));
  } catch (e) {
    next(e);
  }
};
export const get: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.getItem(Number(req.params.id)));
  } catch (e) {
    next(e);
  }
};
export const create: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await service.createItem(res.locals.validated.body));
  } catch (e) {
    next(e);
  }
};
export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json(
      await service.updateItem(
        Number(req.params.id),
        res.locals.validated.body,
      ),
    );
  } catch (e) {
    next(e);
  }
};
export const remove: RequestHandler = async (req, res, next) => {
  try {
    await service.deleteItem(Number(req.params.id));
    res.status(204).end();
  } catch (e) {
    next(e);
  }
};
