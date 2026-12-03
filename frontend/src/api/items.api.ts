import { request } from "./client";
import type { Category } from "../types";
import { normalizeItem, type ApiItem } from "./normalizers";
export type ItemPayload = {
  name: string;
  categoryId: number;
  unit: string;
  quantity: number;
  minStock: number;
  unitCost: number;
};
export type ItemUpdatePayload = Omit<ItemPayload, "quantity">;
export type StockFilter = "all" | "in_stock" | "low" | "out";
export const getItems = async (
  search = "",
  stock: StockFilter = "all",
  categoryId?: number,
) => {
  const params = new URLSearchParams({ stock });
  if (search) params.set("search", search);
  if (categoryId !== undefined) params.set("categoryId", String(categoryId));
  const items = await request<ApiItem[]>(`/items?${params.toString()}`);
  return items.map(normalizeItem);
};
export const getItem = async (id: number) =>
  normalizeItem(await request<ApiItem>(`/items/${id}`));
export const getCategories = () => request<Category[]>("/categories");
export const saveItem = async (
  payload: ItemPayload | ItemUpdatePayload,
  id?: number,
) =>
  normalizeItem(
    await request<ApiItem>(id ? `/items/${id}` : "/items", {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    }),
  );
export const deleteItem = (id: number) =>
  request<void>(`/items/${id}`, { method: "DELETE" });
