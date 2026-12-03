import { pool } from "../db/pool";
import { AppError, NotFoundError } from "../errors/AppError";
export async function listCategories() {
  const { rows } = await pool.query(
    "SELECT id,name FROM categories ORDER BY name",
  );
  return rows;
}
export async function getCategory(id: number) {
  const { rows } = await pool.query(
    "SELECT id,name FROM categories WHERE id=$1",
    [id],
  );
  if (!rows[0]) throw new NotFoundError("Category not found");
  return rows[0];
}
export async function createCategory(name: string) {
  const { rows } = await pool.query(
    "INSERT INTO categories(name) VALUES($1) RETURNING id,name",
    [name],
  );
  return rows[0];
}
export async function updateCategory(id: number, name: string) {
  const { rows } = await pool.query(
    "UPDATE categories SET name=$2 WHERE id=$1 RETURNING id,name",
    [id, name],
  );
  if (!rows[0]) throw new NotFoundError("Category not found");
  return rows[0];
}
export async function deleteCategory(id: number) {
  try {
    const result = await pool.query("DELETE FROM categories WHERE id=$1", [id]);
    if (!result.rowCount) throw new NotFoundError("Category not found");
  } catch (e) {
    if ((e as { code?: string }).code === "23503")
      throw new AppError(
        409,
        "CATEGORY_IN_USE",
        "Category has inventory items",
      );
    throw e;
  }
}
