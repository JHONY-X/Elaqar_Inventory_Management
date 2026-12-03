import { pool } from "../db/pool";
export async function listMovements(filters: {
  itemId?: number;
  type?: "IN" | "OUT";
  limit: number;
  offset: number;
}) {
  const where: string[] = [];
  const values: unknown[] = [];
  if (filters.itemId) {
    values.push(filters.itemId);
    where.push(`m.item_id=$${values.length}`);
  }
  if (filters.type) {
    values.push(filters.type);
    where.push(`m.type=$${values.length}`);
  }
  values.push(filters.limit);
  const limit = `$${values.length}`;
  values.push(filters.offset);
  const offset = `$${values.length}`;
  const { rows } = await pool.query(
    `SELECT m.id,m.item_id AS "itemId",i.name AS "itemName",m.type,m.quantity,m.reason,m.quantity_after AS "quantityAfter",m.created_at AS "createdAt" FROM stock_movements m JOIN inventory_items i ON i.id=m.item_id ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY m.created_at DESC,m.id DESC LIMIT ${limit} OFFSET ${offset}`,
    values,
  );
  return rows;
}
