import { request } from "./client";
import { normalizeMovement, type ApiMovement } from "./normalizers";
export type MovementPayload = {
  itemId: number;
  type: "IN" | "OUT";
  quantity: number;
  reason: string;
};
export const getMovements = async (itemId?: number) => {
  const movements = await request<ApiMovement[]>(
    `/movements${itemId ? `?itemId=${itemId}` : ""}`,
  );
  return movements.map(normalizeMovement);
};
export const createMovement = async (payload: MovementPayload) =>
  normalizeMovement(
    await request<ApiMovement>("/movements", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  );
