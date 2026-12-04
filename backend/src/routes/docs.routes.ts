import { Router } from "express";

const router = Router();

const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Elqar Mini Inventory Management API",
    version: "1.0.0",
    description:
      "REST API for managing kitchen inventory items, categories, stock movements, and dashboard summaries.",
  },
  servers: [{ url: "/api", description: "API Base" }],
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        responses: { "200": { description: "Database and API are healthy" } },
      },
    },
    "/dashboard": {
      get: {
        summary: "Get dashboard summary",
        responses: { "200": { description: "Totals, low-stock items, and recent movements" } },
      },
    },
    "/categories": {
      get: {
        summary: "List all categories",
        responses: { "200": { description: "Array of categories" } },
      },
    },
    "/items": {
      get: {
        summary: "List inventory items",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "categoryId", in: "query", schema: { type: "integer" } },
          {
            name: "stock",
            in: "query",
            schema: { type: "string", enum: ["all", "in_stock", "low", "out"] },
          },
        ],
        responses: { "200": { description: "Filtered inventory items" } },
      },
      post: {
        summary: "Create a new inventory item",
        responses: {
          "201": { description: "Created item" },
          "400": { description: "Validation error" },
        },
      },
    },
    "/items/{id}": {
      get: {
        summary: "Get item by ID",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } },
        ],
        responses: {
          "200": { description: "Item details" },
          "404": { description: "Item not found" },
        },
      },
      patch: {
        summary: "Update item metadata (quantity is immutable)",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } },
        ],
        responses: {
          "200": { description: "Updated item" },
          "400": { description: "Validation error" },
          "404": { description: "Item not found" },
        },
      },
      delete: {
        summary: "Soft-delete an item",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } },
        ],
        responses: {
          "204": { description: "Deleted" },
          "404": { description: "Item not found" },
        },
      },
    },
    "/movements": {
      get: {
        summary: "List stock movements",
        parameters: [
          { name: "itemId", in: "query", schema: { type: "integer" } },
        ],
        responses: { "200": { description: "Array of stock movements" } },
      },
      post: {
        summary: "Record an IN or OUT stock movement",
        responses: {
          "201": { description: "Movement recorded" },
          "400": { description: "Validation error" },
          "409": { description: "Insufficient stock" },
        },
      },
    },
  },
};

router.get("/docs.json", (_req, res) => {
  res.json(openApiSpec);
});

router.get("/docs", (_req, res) => {
  res.type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Elqar Inventory API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({ url: '/api/docs.json', dom_id: '#swagger-ui' });
  </script>
</body>
</html>`);
});

export default router;
