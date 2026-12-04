import { pool } from "../db/pool";
import { NotFoundError } from "../errors/AppError";
import type { ItemInput } from "../schemas/item.schema";
const columns = `i.id, i.name, i.category_id AS "categoryId", c.name AS "categoryName", i.unit, i.quantity, i.min_stock AS "minStock", i.unit_cost AS "unitCost", i.created_at AS "createdAt", i.updated_at AS "updatedAt"`;
export async function listItems(filters: {
  search?: string;
  categoryId?: number;
  stock: "all" | "in_stock" | "low" | "out";
}) {
  const trimmedSearch = filters.search?.trim();
  const escapedSearch = trimmedSearch
    ? `%${trimmedSearch.replace(/[\\%_]/g, "\\$&")}%`
    : null;
  const { rows } = await pool.query(
    `SELECT ${columns}
     FROM inventory_items i JOIN categories c ON c.id=i.category_id
     WHERE i.deleted_at IS NULL
       AND ($1::text = 'all'
         OR ($1 = 'out' AND i.quantity = 0)
         OR ($1 = 'low' AND i.quantity > 0 AND i.quantity <= i.min_stock)
         OR ($1 = 'in_stock' AND i.quantity > i.min_stock))
       AND ($2::text IS NULL OR i.name ILIKE $2 ESCAPE '\\')
       AND ($3::int IS NULL OR i.category_id = $3)
     ORDER BY i.name`,
    [
      filters.stock,
      escapedSearch,
      filters.categoryId ?? null,
    ],
  );
  return rows;
}
export async function getItem(id: number) {
  const { rows } = await pool.query(
    `SELECT ${columns} FROM inventory_items i JOIN categories c ON c.id=i.category_id WHERE i.id=$1 AND i.deleted_at IS NULL`,
    [id],
  );
  if (!rows[0]) throw new NotFoundError("Item not found");
  return rows[0];
}
export async function createItem(input: ItemInput) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      "INSERT INTO inventory_items(name,category_id,unit,quantity,min_stock,unit_cost) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",
      [
        input.name,
        input.categoryId,
        input.unit,
        input.quantity,
        input.minStock,
        input.unitCost,
      ],
    );
    if (input.quantity > 0) {
      await client.query(
        "INSERT INTO stock_movements(item_id,type,quantity,reason,quantity_after) VALUES($1,'IN',$2,'Initial stock',$2)",
        [rows[0].id, input.quantity],
      );
    }
    await client.query("COMMIT");
    return getItem(rows[0].id);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
type ItemUpdateInput = Partial<Omit<ItemInput, "quantity">>;
export async function updateItem(id: number, input: ItemUpdateInput) {
  const fields: Record<string, string> = {
    name: "name",
    categoryId: "category_id",
    unit: "unit",
    minStock: "min_stock",
    unitCost: "unit_cost",
  };
  const entries = Object.entries(input).filter(([key]) => fields[key]);
  if (!entries.length) return getItem(id);
  const sets = entries.map(([key], i) => `${fields[key]}=$${i + 1}`);
  const values = entries.map(([, v]) => v);
  values.push(id);
  const result = await pool.query(
    `UPDATE inventory_items SET ${sets.join(",")},updated_at=now() WHERE id=$${values.length} AND deleted_at IS NULL`,
    values,
  );
  if (!result.rowCount) throw new NotFoundError("Item not found");
  return getItem(id);
}
export async function deleteItem(id: number) {
  const result = await pool.query(
    "UPDATE inventory_items SET deleted_at=now() WHERE id=$1 AND deleted_at IS NULL",
    [id],
  );
  if (!result.rowCount) throw new NotFoundError("Item not found");
}
