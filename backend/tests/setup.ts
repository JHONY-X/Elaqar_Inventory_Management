import "dotenv/config";
import { beforeAll, beforeEach, afterAll } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl)
  throw new Error(
    "TEST_DATABASE_URL is required; refusing to run integration tests",
  );
if (testUrl === process.env.DATABASE_URL)
  throw new Error(
    "TEST_DATABASE_URL must not equal DATABASE_URL; refusing to run integration tests",
  );
process.env.DATABASE_URL = testUrl;

let pool: typeof import("../src/db/pool").pool;
beforeAll(async () => {
  ({ pool } = await import("../src/db/pool"));
  await pool.query(
    await readFile(resolve(process.cwd(), "src/db/schema.sql"), "utf8"),
  );
});
beforeEach(async () => {
  await pool.query(
    "TRUNCATE stock_movements,inventory_items,categories RESTART IDENTITY CASCADE",
  );
});
afterAll(async () => {
  await pool?.end();
});
