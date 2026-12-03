import type { Dashboard, Item, Movement } from "../types";

type NumericValue = number | string;
export type ApiItem = Omit<Item, "quantity" | "minStock" | "unitCost"> & {
  quantity: NumericValue;
  minStock: NumericValue;
  unitCost: NumericValue;
};
export type ApiMovement = Omit<Movement, "quantity" | "quantityAfter"> & {
  quantity: NumericValue;
  quantityAfter: NumericValue;
};
export type ApiDashboard = Omit<
  Dashboard,
  "totalValue" | "lowStock" | "recentMovements"
> & {
  totalValue: NumericValue;
  lowStock: Array<
    Omit<Dashboard["lowStock"][number], "quantity" | "minStock"> & {
      quantity: NumericValue;
      minStock: NumericValue;
    }
  >;
  recentMovements: ApiMovement[];
};

// node-postgres serializes NUMERIC as strings to preserve decimal precision; normalize them at the API boundary.
export function normalizeItem(item: ApiItem): Item {
  return {
    ...item,
    quantity: Number(item.quantity),
    minStock: Number(item.minStock),
    unitCost: Number(item.unitCost),
  };
}

export function normalizeMovement(movement: ApiMovement): Movement {
  return {
    ...movement,
    quantity: Number(movement.quantity),
    quantityAfter: Number(movement.quantityAfter),
  };
}

export function normalizeDashboard(dashboard: ApiDashboard): Dashboard {
  return {
    ...dashboard,
    totalValue: Number(dashboard.totalValue),
    lowStock: dashboard.lowStock.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      minStock: Number(item.minStock),
    })),
    recentMovements: dashboard.recentMovements.map(normalizeMovement),
  };
}
