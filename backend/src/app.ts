import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { pool } from "./db/pool";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";
import categoriesRouter from "./routes/categories.routes";
import itemsRouter from "./routes/items.routes";
import movementsRouter from "./routes/movements.routes";
import dashboardRouter from "./routes/dashboard.routes";
import docsRouter from "./routes/docs.routes";

export const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  await pool.query("SELECT 1"); // proves the database connection works
  res.json({ status: "ok" });
});

app.use("/api/categories", categoriesRouter);
app.use("/api/items", itemsRouter);
app.use("/api/movements", movementsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api", docsRouter);

app.use(notFound);
app.use(errorHandler);
