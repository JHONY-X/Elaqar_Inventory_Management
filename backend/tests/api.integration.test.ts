import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { AddressInfo } from "node:net";
import { app } from "../src/app";
import { pool } from "../src/db/pool";

let server: ReturnType<typeof app.listen>;
let baseUrl = "";
let itemId: number;
let categoryId: number;
beforeAll(async () => {
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  if (server?.listening)
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
});
beforeEach(async () => {
  const { rows } = await pool.query(
    "INSERT INTO categories(name) VALUES('Test category') RETURNING id",
  );
  categoryId = rows[0].id;
  const item = await pool.query(
    "INSERT INTO inventory_items(name,category_id,unit,quantity,min_stock,unit_cost) VALUES('Test item',$1,'each',20,5,2.50) RETURNING id",
    [rows[0].id],
  );
  itemId = item.rows[0].id;
  await pool.query(
    "INSERT INTO stock_movements(item_id,type,quantity,reason,quantity_after) VALUES($1,'IN',20,'Initial stock',20)",
    [itemId],
  );
});

describe("inventory API against PostgreSQL", () => {
  it("creates, lists, updates, and soft-deletes an item", async () => {
    const create = await fetch(`${baseUrl}/api/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "New item",
        categoryId: 1,
        unit: "box",
        unitCost: 3.25,
      }),
    });
    expect(create.status).toBe(201);
    const item = (await create.json()) as { id: number; quantity: string };
    expect(Number(item.quantity)).toBe(0);
    const quantityUpdate = await fetch(`${baseUrl}/api/items/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quantity: 4 }),
    });
    expect(quantityUpdate.status).toBe(400);
    expect(JSON.stringify(await quantityUpdate.json())).toContain("quantity");
    expect(
      Number(
        (
          await pool.query("SELECT quantity FROM inventory_items WHERE id=$1", [
            item.id,
          ])
        ).rows[0].quantity,
      ),
    ).toBe(0);
    const update = await fetch(`${baseUrl}/api/items/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Updated item" }),
    });
    expect(update.status).toBe(200);
    const remove = await fetch(`${baseUrl}/api/items/${item.id}`, {
      method: "DELETE",
    });
    expect(remove.status).toBe(204);
    const list = await fetch(`${baseUrl}/api/items`);
    const items = (await list.json()) as Array<{ id: number }>;
    expect(items.some((row) => row.id === item.id)).toBe(false);
  });
  it("records stock changes atomically and rejects an oversell", async () => {
    const bad = await fetch(`${baseUrl}/api/movements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        itemId,
        type: "OUT",
        quantity: 21,
        reason: "test",
      }),
    });
    expect(bad.status).toBe(409);
    expect(
      Number(
        (
          await pool.query("SELECT quantity FROM inventory_items WHERE id=$1", [
            itemId,
          ])
        ).rows[0].quantity,
      ),
    ).toBe(20);
    const good = await fetch(`${baseUrl}/api/movements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        itemId,
        type: "OUT",
        quantity: 3,
        reason: "test usage",
      }),
    });
    expect(good.status).toBe(201);
    expect(
      Number(
        (
          await pool.query("SELECT quantity FROM inventory_items WHERE id=$1", [
            itemId,
          ])
        ).rows[0].quantity,
      ),
    ).toBe(17);
    expect(
      Number(
        (
          await pool.query(
            "SELECT count(*) FROM stock_movements WHERE item_id=$1",
            [itemId],
          )
        ).rows[0].count,
      ),
    ).toBe(2);
  });

  it.each([1e15, 0.0004, 1.2345, "abc", null])(
    "rejects invalid movement quantity %s as a client error",
    async (quantity) => {
      const response = await fetch(`${baseUrl}/api/movements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          itemId,
          type: "IN",
          quantity,
          reason: "test input",
        }),
      });
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe("VALIDATION_ERROR");
    },
  );

  it("accepts valid decimals, records initial stock, and rejects invalid item decimals", async () => {
    const create = await fetch(`${baseUrl}/api/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Initial stock item",
        categoryId,
        unit: "kg",
        quantity: 2.5,
        minStock: 1.25,
        unitCost: 4.75,
      }),
    });
    expect(create.status).toBe(201);
    const created = (await create.json()) as { id: number };
    const initialMovement = await pool.query(
      "SELECT type,quantity,reason,quantity_after FROM stock_movements WHERE item_id=$1",
      [created.id],
    );
    expect(initialMovement.rows).toMatchObject([
      {
        type: "IN",
        quantity: "2.500",
        reason: "Initial stock",
        quantity_after: "2.500",
      },
    ]);

    for (const invalidFields of [
      { quantity: 1.2345 },
      { minStock: 1000000 },
      { unitCost: 1.234 },
      { unitCost: 1000000 },
    ]) {
      const invalid = await fetch(`${baseUrl}/api/items`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Invalid item",
          categoryId,
          unit: "kg",
          unitCost: 1,
          ...invalidFields,
        }),
      });
      expect(invalid.status).toBe(400);
    }
    for (const invalidFields of [{ minStock: 1.2345 }, { unitCost: 1.234 }]) {
      const invalidUpdate = await fetch(`${baseUrl}/api/items/${created.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(invalidFields),
      });
      expect(invalidUpdate.status).toBe(400);
    }

    const validMovement = await fetch(`${baseUrl}/api/movements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        itemId: created.id,
        type: "OUT",
        quantity: 2.5,
        reason: "valid decimal test",
      }),
    });
    expect(validMovement.status).toBe(201);
  });

  it("rejects an inbound movement that would exceed the stock maximum", async () => {
    const response = await fetch(`${baseUrl}/api/movements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        itemId,
        type: "IN",
        quantity: 999990,
        reason: "overflow test",
      }),
    });
    expect(response.status).toBe(400);
    expect((await response.json()).error.message).toContain("999999.999");
    expect(
      Number(
        (
          await pool.query("SELECT quantity FROM inventory_items WHERE id=$1", [
            itemId,
          ])
        ).rows[0].quantity,
      ),
    ).toBe(20);
  });

  it("keeps every item's quantity equal to its movement ledger total", async () => {
    for (const movement of [
      { type: "OUT", quantity: 2.5, reason: "usage" },
      { type: "IN", quantity: 1, reason: "delivery" },
    ] as const) {
      const response = await fetch(`${baseUrl}/api/movements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ itemId, ...movement }),
      });
      expect(response.status).toBe(201);
    }
    const mismatches = await pool.query(
      `SELECT i.id
       FROM inventory_items i
       LEFT JOIN stock_movements m ON m.item_id = i.id
       GROUP BY i.id, i.quantity
       HAVING i.quantity <> COALESCE(SUM(
         CASE WHEN m.type = 'IN' THEN m.quantity
              WHEN m.type = 'OUT' THEN -m.quantity
              ELSE 0 END
       ), 0)`,
    );
    expect(mismatches.rows).toEqual([]);
  });
  it("serializes concurrent stock withdrawals without allowing negative inventory", async () => {
    const attempts = await Promise.all(
      Array.from({ length: 8 }, () =>
        fetch(`${baseUrl}/api/movements`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            itemId,
            type: "OUT",
            quantity: 5,
            reason: "concurrent usage",
          }),
        }),
      ),
    );
    expect(attempts.filter((response) => response.status === 201)).toHaveLength(
      4,
    );
    expect(attempts.filter((response) => response.status === 409)).toHaveLength(
      4,
    );
    const stock = await pool.query(
      "SELECT quantity FROM inventory_items WHERE id=$1",
      [itemId],
    );
    expect(Number(stock.rows[0].quantity)).toBe(0);
    const ledger = await pool.query(
      "SELECT count(*) FROM stock_movements WHERE item_id=$1",
      [itemId],
    );
    expect(Number(ledger.rows[0].count)).toBe(5);
  });

  it("filters zero, low, and in-stock items in PostgreSQL", async () => {
    await pool.query(
      "INSERT INTO inventory_items(name,category_id,unit,quantity,min_stock,unit_cost) VALUES('Salt',$1,'kg',0,2,0.50),('Flour',$1,'kg',3,5,0.90),('Rice',$1,'kg',8,5,1.40)",
      [categoryId],
    );

    const outResponse = await fetch(`${baseUrl}/api/items?stock=out`);
    const outItems = (await outResponse.json()) as Array<{
      name: string;
      quantity: string;
    }>;
    expect(outResponse.status).toBe(200);
    expect(outItems.map((item) => item.name)).toEqual(["Salt"]);
    expect(outItems.every((item) => Number(item.quantity) === 0)).toBe(true);

    const lowResponse = await fetch(`${baseUrl}/api/items?stock=low`);
    const lowItems = (await lowResponse.json()) as Array<{
      name: string;
      quantity: string;
      minStock: string;
    }>;
    expect(lowItems.map((item) => item.name)).toEqual(["Flour"]);
    expect(
      lowItems.every(
        (item) =>
          Number(item.quantity) > 0 &&
          Number(item.quantity) <= Number(item.minStock),
      ),
    ).toBe(true);

    const inStockResponse = await fetch(`${baseUrl}/api/items?stock=in_stock`);
    const inStockItems = (await inStockResponse.json()) as Array<{
      name: string;
      quantity: string;
      minStock: string;
    }>;
    expect(inStockItems.map((item) => item.name)).toEqual([
      "Rice",
      "Test item",
    ]);
    expect(
      inStockItems.every(
        (item) => Number(item.quantity) > Number(item.minStock),
      ),
    ).toBe(true);
  });

  it("combines stock, search, and category filters and rejects invalid queries", async () => {
    await pool.query(
      "INSERT INTO inventory_items(name,category_id,unit,quantity,min_stock,unit_cost) VALUES('Flour',$1,'kg',3,5,0.90),('Flour',$1,'kg',0,5,0.90)",
      [categoryId],
    );
    const combined = await fetch(
      `${baseUrl}/api/items?stock=low&search=Flour&categoryId=${categoryId}`,
    );
    const combinedItems = (await combined.json()) as Array<{
      name: string;
      categoryId: number;
      quantity: string;
    }>;
    expect(combined.status).toBe(200);
    expect(combinedItems).toHaveLength(1);
    expect(combinedItems[0]).toMatchObject({ name: "Flour", categoryId });
    expect(Number(combinedItems[0].quantity)).toBe(3);

    const invalidStock = await fetch(`${baseUrl}/api/items?stock=banana`);
    expect(invalidStock.status).toBe(400);
    expect((await invalidStock.json()).error.code).toBe("VALIDATION_ERROR");
    const unknownParam = await fetch(`${baseUrl}/api/items?surprise=true`);
    expect(unknownParam.status).toBe(400);
    expect((await unknownParam.json()).error.code).toBe("VALIDATION_ERROR");
  });

  it("includes out-of-stock items in the dashboard replenishment list and count", async () => {
    await pool.query(
      "INSERT INTO inventory_items(name,category_id,unit,quantity,min_stock,unit_cost) VALUES('Salt',$1,'kg',0,2,0.50),('Flour',$1,'kg',3,5,0.90)",
      [categoryId],
    );
    const response = await fetch(`${baseUrl}/api/dashboard`);
    const dashboard = (await response.json()) as {
      replenishmentCount: number;
      lowStock: Array<{ name: string; quantity: string; minStock: string }>;
    };
    expect(dashboard.replenishmentCount).toBe(2);
    expect(dashboard.lowStock.map((item) => item.name)).toEqual([
      "Salt",
      "Flour",
    ]);
    expect(
      dashboard.lowStock.every(
        (item) => Number(item.quantity) <= Number(item.minStock),
      ),
    ).toBe(true);
  });
});
