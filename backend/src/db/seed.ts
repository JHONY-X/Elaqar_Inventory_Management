import { pool } from "./pool";

const categories = [
  "Produce",
  "Dairy",
  "Meat",
  "Dry Goods",
  "Oils",
  "Beverages",
  "Supplies",
];

// Final quantity = inQty - outQty, so each item's history explains its stock.
const items = [
  {
    name: "Tomatoes",
    category: "Produce",
    unit: "kg",
    minStock: 10,
    unitCost: 1.8,
    inQty: 25,
    outQty: 8,
  },
  {
    name: "Chicken Breast",
    category: "Meat",
    unit: "kg",
    minStock: 10,
    unitCost: 6.5,
    inQty: 30,
    outQty: 22,
  },
  {
    name: "Mozzarella",
    category: "Dairy",
    unit: "kg",
    minStock: 6,
    unitCost: 8.2,
    inQty: 15,
    outQty: 4,
  },
  {
    name: "Milk",
    category: "Dairy",
    unit: "litres",
    minStock: 10,
    unitCost: 1.1,
    inQty: 30,
    outQty: 25,
  },
  {
    name: "Eggs",
    category: "Dairy",
    unit: "pieces",
    minStock: 60,
    unitCost: 0.25,
    inQty: 240,
    outQty: 200,
  },
  {
    name: "Flour",
    category: "Dry Goods",
    unit: "kg",
    minStock: 15,
    unitCost: 0.9,
    inQty: 50,
    outQty: 12,
  },
  {
    name: "Rice",
    category: "Dry Goods",
    unit: "kg",
    minStock: 20,
    unitCost: 1.4,
    inQty: 40,
    outQty: 5,
  },
  {
    name: "Salt",
    category: "Dry Goods",
    unit: "kg",
    minStock: 2,
    unitCost: 0.5,
    inQty: 10,
    outQty: 10,
  },
  {
    name: "Olive Oil",
    category: "Oils",
    unit: "litres",
    minStock: 5,
    unitCost: 7.5,
    inQty: 20,
    outQty: 17,
  },
  {
    name: "Coffee Beans",
    category: "Beverages",
    unit: "kg",
    minStock: 4,
    unitCost: 12,
    inQty: 12,
    outQty: 3,
  },
  {
    name: "Paper Napkins",
    category: "Supplies",
    unit: "packs",
    minStock: 20,
    unitCost: 0.8,
    inQty: 50,
    outQty: 20,
  },
  {
    name: "Dish Soap",
    category: "Supplies",
    unit: "litres",
    minStock: 3,
    unitCost: 2.4,
    inQty: 10,
    outQty: 9,
  },
];

const HOUR = 60 * 60 * 1000;

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Development seed: wipes existing data first.
    await client.query(
      "TRUNCATE stock_movements, inventory_items, categories RESTART IDENTITY CASCADE",
    );

    const categoryIds = new Map<string, number>();
    for (const name of categories) {
      const { rows } = await client.query(
        "INSERT INTO categories (name) VALUES ($1) RETURNING id",
        [name],
      );
      categoryIds.set(name, rows[0].id);
    }

    for (const [i, item] of items.entries()) {
      const finalQty = item.inQty - item.outQty;
      const { rows } = await client.query(
        `INSERT INTO inventory_items (name, category_id, unit, quantity, min_stock, unit_cost)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [
          item.name,
          categoryIds.get(item.category),
          item.unit,
          finalQty,
          item.minStock,
          item.unitCost,
        ],
      );
      const itemId = rows[0].id;

      await client.query(
        `INSERT INTO stock_movements (item_id, type, quantity, reason, quantity_after, created_at)
         VALUES ($1, 'IN', $2, 'Initial stock', $2, $3)`,
        [itemId, item.inQty, new Date(Date.now() - (200 + i) * HOUR)],
      );

      if (item.outQty > 0) {
        await client.query(
          `INSERT INTO stock_movements (item_id, type, quantity, reason, quantity_after, created_at)
           VALUES ($1, 'OUT', $2, 'Kitchen usage', $3, $4)`,
          [
            itemId,
            item.outQty,
            finalQty,
            new Date(Date.now() - (3 * i + 1) * HOUR),
          ],
        );
      }
    }

    await client.query("COMMIT");
    console.log(
      `Seeded ${categories.length} categories and ${items.length} items.`,
    );
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
