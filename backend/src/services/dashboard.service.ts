import { pool } from "../db/pool";
export async function getDashboard() {
  const {
    rows: [summary],
  } = await pool.query(
    `SELECT COUNT(*)::int AS "totalItems",COALESCE(SUM(quantity*unit_cost),0)::numeric(14,2) AS "totalValue",COUNT(*) FILTER(WHERE quantity>0 AND quantity<=min_stock)::int AS "lowStockItems",COUNT(*) FILTER(WHERE quantity=0)::int AS "outOfStockItems",COUNT(*) FILTER(WHERE quantity<=min_stock)::int AS "replenishmentCount" FROM inventory_items WHERE deleted_at IS NULL`,
  );
  const { rows: lowStock } = await pool.query(
    `SELECT i.id,i.name,i.quantity,i.min_stock AS "minStock",i.unit,c.name AS "categoryName" FROM inventory_items i JOIN categories c ON c.id=i.category_id WHERE i.deleted_at IS NULL AND i.quantity<=i.min_stock ORDER BY CASE WHEN i.min_stock=0 THEN 0 ELSE i.quantity/i.min_stock END`,
  );
  const { rows: recentMovements } = await pool.query(
    `SELECT m.id,m.item_id AS "itemId",i.name AS "itemName",m.type,m.quantity,m.reason,m.quantity_after AS "quantityAfter",m.created_at AS "createdAt" FROM stock_movements m JOIN inventory_items i ON i.id=m.item_id ORDER BY m.created_at DESC,m.id DESC LIMIT 8`,
  );
  return { ...summary, lowStock, recentMovements };
}
