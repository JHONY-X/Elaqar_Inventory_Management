import { Router } from "express";
import * as controller from "../controllers/categories.controller";
import { validate } from "../middleware/validate";
const router = Router();
router.get("/", controller.list);
router.get(
  "/:id",
  validate(controller.categoryIdSchema, "params"),
  controller.get,
);
router.post("/", validate(controller.categoryBodySchema), controller.create);
router.patch(
  "/:id",
  validate(controller.categoryIdSchema, "params"),
  validate(controller.categoryBodySchema),
  controller.update,
);
router.delete(
  "/:id",
  validate(controller.categoryIdSchema, "params"),
  controller.remove,
);
export default router;
