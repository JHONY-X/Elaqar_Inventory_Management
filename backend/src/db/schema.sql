-- Elqar Mini Inventory Management System: database schema.
-- Safe to run more than once (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS categories (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  category_id INT  NOT NULL REFERENCES categories(id),
  unit        TEXT NOT NULL,
  quantity    NUMERIC(12,3) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  min_stock   NUMERIC(12,3) NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
  unit_cost   NUMERIC(12,2) NOT NULL CHECK (unit_cost >= 0),
  deleted_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id             SERIAL PRIMARY KEY,
  item_id        INT  NOT NULL REFERENCES inventory_items(id),
  type           TEXT NOT NULL CHECK (type IN ('IN', 'OUT')),
  quantity       NUMERIC(12,3) NOT NULL CHECK (quantity > 0),
  reason         TEXT NOT NULL CHECK (length(trim(reason)) > 0),
  quantity_after NUMERIC(12,3) NOT NULL CHECK (quantity_after >= 0),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_items_category ON inventory_items (category_id);
CREATE INDEX IF NOT EXISTS idx_items_name ON inventory_items (lower(name));
CREATE INDEX IF NOT EXISTS idx_movements_item_created ON stock_movements (item_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_movements_created ON stock_movements (created_at DESC);
