import { Router } from "express";
import * as controller from "../controllers/items.controller";
import { validate } from "../middleware/validate";
import {
  createItemSchema,
  itemIdSchema,
  itemQuerySchema,
  updateItemSchema,
} from "../schemas/item.schema";
const router = Router();
router.get("/", validate(itemQuerySchema, "query"), controller.list);
router.get("/:id", validate(itemIdSchema, "params"), controller.get);
router.post("/", validate(createItemSchema), controller.create);
router.patch(
  "/:id",
  validate(itemIdSchema, "params"),
  validate(updateItemSchema),
  controller.update,
);
router.delete("/:id", validate(itemIdSchema, "params"), controller.remove);
export default router;
