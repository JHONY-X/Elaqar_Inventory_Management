# Elqar Inventory Management

A small inventory application for tracking catalogue items, categories, stock levels, and stock movements. The backend uses Express, TypeScript, Zod, and PostgreSQL. The frontend uses React, TypeScript, Vite, and plain CSS.

## Requirements

- Node.js 20 or newer and npm (use an active Node.js LTS release)
- A running PostgreSQL 18 server, or a compatible PostgreSQL server
- A PostgreSQL role that can create/use the application databases

The example connection URLs use PostgreSQL on `localhost:5432`.

The application uses PostgreSQL through `pg`; it does not use SQLite or Docker. Keep credentials in local `.env` files, never in source control.

## Setup on Linux

Install Node.js LTS (20 or newer), npm, PostgreSQL, and `psql` using the package instructions for your Linux distribution. Ensure PostgreSQL is running before continuing. The commands below create two separate databases owned by an application role. `\password` prompts for the password so it does not need to be placed in shell history:

```sh
sudo -u postgres psql
```

At the `psql` prompt:

```sql
CREATE ROLE elqar_app LOGIN;
\password elqar_app
CREATE DATABASE elqar_inventory OWNER elqar_app;
CREATE DATABASE elqar_inventory_test OWNER elqar_app;
\q
```

Clone the repository, then create both local environment files from their examples:

```sh
git clone <repository-url> elqar-inventory
cd elqar-inventory
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`. Replace `YOUR_USER` with `elqar_app` and `YOUR_PASSWORD` with the password you set above. If the password contains reserved URL characters, percent-encode it in each connection URL. Keep the non-secret defaults unless your local ports differ:

```dotenv
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/elqar_inventory
PORT=4000
CORS_ORIGIN=http://localhost:5173
TEST_DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/elqar_inventory_test
```

`frontend/.env` uses the API URL below; change it only if the backend is at another URL:

```dotenv
VITE_API_URL=http://localhost:4000/api
```

Install and initialize the backend from a terminal:

```sh
cd backend
npm install
npm run migrate
npm run seed
npm run dev
```

`npm run migrate` applies `src/db/schema.sql`. **`npm run seed` truncates and replaces all development database data** before inserting the sample catalogue and movements. Run it only when you intend to reset that database. The development API listens on port `4000`; `GET /api/health` checks the database connection.

In a second terminal opened at the repository's parent directory, start the frontend:

```sh
cd elqar-inventory/frontend
npm install
npm run dev
```

Vite listens on port `5173` and prints the local URL (normally `http://localhost:5173`). For a production backend build, run `npm run build` and then `npm start` from `backend/`. To build the frontend bundle, run `npm run build` from `frontend/`.

## API

All routes are prefixed with `/api`. Successful responses are JSON except for delete operations, which return HTTP `204` with no body. Errors use `{ "error": { "code": "...", "message": "...", "details": ... } }`; `details` is present when applicable. Validation failures return HTTP `400` with code `VALIDATION_ERROR`.

| Method   | Route                                         | Description                                                                                                                                                                                            |
| -------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`    | `/api/health`                                 | Check that the API can query PostgreSQL                                                                                                                                                                |
| `GET`    | `/api/categories`                             | List categories                                                                                                                                                                                        |
| `GET`    | `/api/categories/:id`                         | Read one category                                                                                                                                                                                      |
| `POST`   | `/api/categories`                             | Create a category (`name`)                                                                                                                                                                             |
| `PATCH`  | `/api/categories/:id`                         | Rename a category (`name`)                                                                                                                                                                             |
| `DELETE` | `/api/categories/:id`                         | Delete a category that has no items                                                                                                                                                                    |
| `GET`    | `/api/items`                                  | List active items; optional query parameters are `search`, `categoryId`, and `stock=all\|in_stock\|low\|out`. All supplied filters combine with AND. Unknown query keys return `400 VALIDATION_ERROR`. |
| `GET`    | `/api/items/:id`                              | Read one active item                                                                                                                                                                                   |
| `POST`   | `/api/items`                                  | Create an item; initial `quantity` and `minStock` default to zero                                                                                                                                      |
| `PATCH`  | `/api/items/:id`                              | Partially update item details. `quantity` and unknown fields are rejected with `400 VALIDATION_ERROR`; change stock through movements.                                                                 |
| `DELETE` | `/api/items/:id`                              | Soft-delete an item                                                                                                                                                                                    |
| `GET`    | `/api/movements?itemId=&type=&limit=&offset=` | List movements, newest first. `itemId` and `type` are optional; `limit` defaults to 100 (maximum 200) and `offset` defaults to 0.                                                                      |
| `POST`   | `/api/movements`                              | Record an `IN` or `OUT` movement with `itemId`, `type`, `quantity`, and `reason` in the JSON body                                                                                                      |
| `GET`    | `/api/dashboard`                              | Read summary counts/value, the restock list, and up to 8 recent movements                                                                                                                              |

### Movement examples

Record a receipt. The item ID must already exist:

```sh
curl -X POST http://localhost:4000/api/movements \
  -H 'Content-Type: application/json' \
  -d '{"itemId":1,"type":"IN","quantity":2.5,"reason":"Supplier delivery"}'
```

The response is HTTP `201`; PostgreSQL `NUMERIC` fields are serialized as strings:

```json
{
  "id": 25,
  "itemId": 1,
  "type": "IN",
  "quantity": "2.500",
  "reason": "Supplier delivery",
  "quantityAfter": "19.500",
  "createdAt": "2025-01-01T10:00:00.000Z"
}
```

Read the latest movements for an item, optionally filtered by type and paged:

```sh
curl 'http://localhost:4000/api/movements?itemId=1&type=IN&limit=1&offset=0'
```

The response is an array; each list item also includes `itemName`:

```json
[
  {
    "id": 25,
    "itemId": 1,
    "itemName": "Tomatoes",
    "type": "IN",
    "quantity": "2.500",
    "reason": "Supplier delivery",
    "quantityAfter": "19.500",
    "createdAt": "2025-01-01T10:00:00.000Z"
  }
]
```

### Dashboard response

```sh
curl http://localhost:4000/api/dashboard
```

The response has these fields: `totalItems`, `totalValue`, `lowStockItems`, `outOfStockItems`, `replenishmentCount`, `lowStock`, and `recentMovements`. Counts are integers. `totalValue` and the PostgreSQL `NUMERIC` fields in the arrays are serialized as strings.

```jsonc
{
  "totalItems": 12,
  "totalValue": "428.40",
  "lowStockItems": 5,
  "outOfStockItems": 1,
  "replenishmentCount": 6,
  "lowStock": [
    {
      "id": 8,
      "name": "Salt",
      "quantity": "0.000",
      "minStock": "2.000",
      "unit": "kg",
      "categoryName": "Dry Goods",
    },
    // Other active items with quantity <= minStock appear here too.
  ],
  "recentMovements": [
    {
      "id": 2,
      "itemId": 1,
      "itemName": "Tomatoes",
      "type": "OUT",
      "quantity": "8.000",
      "reason": "Kitchen usage",
      "quantityAfter": "17.000",
      "createdAt": "...",
    },
    // Up to 8 most recent movements.
  ],
}
```

The values above are the expected summary after the development seed. Actual IDs, timestamps, and recent movement contents depend on database state.

## Definitions

- **Out of stock (`out`)**: `quantity = 0`.
- **Low stock (`low`)**: `quantity > 0 AND quantity <= minStock`.
- **In stock (`in_stock`)**: `quantity > minStock`.
- **Total inventory value**: the sum of `quantity * unitCost` for active (not soft-deleted) items.
- **Replenishment**: an item with `quantity <= minStock`; this includes both low-stock and out-of-stock items.

The dashboard’s `lowStockItems` count uses the low-stock definition above and excludes zero quantity. `outOfStockItems` counts zero-quantity items. `replenishmentCount` counts both groups. Despite its field name, the `lowStock` array is the dashboard’s restock-attention list and includes out-of-stock items too.

## Approach and architectural decisions

- **Layering:** Express routes bind endpoints and middleware; controllers handle HTTP input/output; services contain database operations; Zod schemas validate request bodies, parameters, and queries.
- **PostgreSQL and SQL:** The backend uses `pg` with explicit raw SQL and parameterized values. This keeps the queries and transaction boundaries visible and avoids an ORM dependency. Dynamic item-update column names are selected from a fixed allowlist.
- **Stock safety:** `recordMovement` begins a transaction, locks the item using `SELECT ... FOR UPDATE`, checks the result, updates the item quantity, inserts the movement, then commits. The item table has a `CHECK (quantity >= 0)` constraint as a database-level backstop. An outbound movement that would go below zero returns HTTP `409`.
- **Movement ledger:** The application exposes no update or delete endpoint for movements and writes stock changes as new movements with a required reason. When an item is created with a positive initial quantity, that quantity is recorded as an `IN` movement with reason `Initial stock`. Tests check that item quantities match the signed movement totals after API operations. Current quantity is stored on `inventory_items`; it is not recalculated from the ledger on every read. The database schema does not make movement rows technically immutable, so direct SQL can bypass the application’s append-only behavior.
- **Corrections:** Correct stock by recording an `IN` or `OUT` movement with an explanatory reason; item PATCH rejects `quantity` so the movement history stays synchronized through the API.
- **Soft deletion:** Deleting an item sets `deleted_at` rather than removing the row. This preserves referenced movement history; normal item list/detail/dashboard queries omit deleted items.
- **Numeric values:** PostgreSQL `NUMERIC` values arrive from `pg` as strings to preserve decimal precision. The frontend converts these values once in `frontend/src/api/normalizers.ts`, at the API boundary.
- **Validation and errors:** Zod validates inputs before services run. Errors are returned in the common `error` object shape described above, with field details on validation errors.
- **PATCH:** Partial updates use `PATCH` so callers can send only the item or category fields they intend to change.
- **Frontend navigation:** The UI uses a small custom React hash router in `frontend/src/App.tsx` (hash changes select among dashboard, inventory, movements, and detail views); it does not use React Router. This is sufficient for the app’s small set of client-side views without adding a router dependency.

## Assumptions

- One local/configured PostgreSQL server is reachable by the backend, and the development and test URLs point to separate databases.
- Inventory quantities and minimums are non-negative, unit costs are non-negative, and each stock movement has a positive quantity and non-empty reason.
- Each item belongs to one category and has one unit label; the application models one inventory location.
- Users with access to the application are trusted operators; there are no user accounts or authorization roles.

## Known limitations

- There is no authentication or authorization, and no multi-user audit identity.
- Inventory is for a single location; there are no transfers or per-location balances.
- The items endpoint has no pagination and returns all items matching the filters.
- Movement history defaults to the latest 100 records. The API supports `limit`/`offset` (up to 200 per request), but the current frontend movement page does not request subsequent pages.
- The dashboard returns at most 8 recent movements; the dashboard UI displays up to 6.
- There is no CSV export, deployment configuration, or frontend automated test suite. Automated integration tests cover the backend only.
- The test setup rejects a missing `TEST_DATABASE_URL` and a value textually equal to `DATABASE_URL`; it does not inspect whether two differently written URLs actually point to the same database. Configure the test URL carefully.
- Movement rows are append-only through the application API, but the database itself does not prohibit direct SQL updates/deletes to the ledger.

## Tests and builds

The backend integration tests use PostgreSQL, not a mock database. In `backend/tests/setup.ts`, the test setup requires `TEST_DATABASE_URL`, refuses an exact string match with `DATABASE_URL`, applies `src/db/schema.sql`, and truncates the test tables before each test. The tests never call the development seed script. Make sure `TEST_DATABASE_URL` points to the dedicated test database because test setup clears its tables.

From `backend/`:

```sh
npx tsc --noEmit
npm test
npm run build
npm start
```

`npm run build` compiles the backend TypeScript to `backend/dist`; `npm start` runs that compiled server and requires the backend `.env` and database to be configured. For the frontend, from `frontend/`:

```sh
npm run build
```

## Bonus features

Automated PostgreSQL integration tests exist for the backend. There is no deployment, CSV export, OpenAPI/Swagger API documentation, or authentication implementation.
