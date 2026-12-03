import { pool } from "../db/pool";
import {
  InsufficientStockError,
  NotFoundError,
  ValidationError,
} from "../errors/AppError";
import type { MovementInput } from "../schemas/movement.schema";

/** Locks the item row so concurrent stock changes serialize; quantity and ledger commit together. */
export async function recordMovement(input: MovementInput) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const locked = await client.query(
      "SELECT quantity FROM inventory_items WHERE id=$1 AND deleted_at IS NULL FOR UPDATE",
      [input.itemId],
    );
    if (!locked.rows[0]) throw new NotFoundError("Item not found");
    const before = Number(locked.rows[0].quantity);
    const after =
      input.type === "IN" ? before + input.quantity : before - input.quantity;
    if (after < 0) throw new InsufficientStockError();
    if (after > 999999.999) {
      throw new ValidationError(
        "Resulting stock exceeds the maximum supported quantity of 999999.999",
      );
    }
    await client.query(
      "UPDATE inventory_items SET quantity=$2,updated_at=now() WHERE id=$1",
      [input.itemId, after],
    );
    const { rows } = await client.query(
      `INSERT INTO stock_movements(item_id,type,quantity,reason,quantity_after) VALUES($1,$2,$3,$4,$5)
    RETURNING id,item_id AS "itemId",type,quantity,reason,quantity_after AS "quantityAfter",created_at AS "createdAt"`,
      [input.itemId, input.type, input.quantity, input.reason, after],
    );
    await client.query("COMMIT");
    return rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
