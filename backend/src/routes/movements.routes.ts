import { Router } from "express";
import * as controller from "../controllers/movements.controller";
import { validate } from "../middleware/validate";
import {
  movementBodySchema,
  movementQuerySchema,
} from "../schemas/movement.schema";
const router = Router();
router.get("/", validate(movementQuerySchema, "query"), controller.list);
router.post("/", validate(movementBodySchema), controller.create);
export default router;
