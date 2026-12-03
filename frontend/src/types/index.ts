export type Category = { id: number; name: string };
export type Item = {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  unit: string;
  quantity: number;
  minStock: number;
  unitCost: number;
  createdAt: string;
  updatedAt: string;
};
export type Movement = {
  id: number;
  itemId: number;
  itemName: string;
  type: "IN" | "OUT";
  quantity: number;
  reason: string;
  quantityAfter: number;
  createdAt: string;
};
export type Dashboard = {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  replenishmentCount: number;
  lowStock: Pick<
    Item,
    "id" | "name" | "quantity" | "minStock" | "unit" | "categoryName"
  >[];
  recentMovements: Movement[];
};
