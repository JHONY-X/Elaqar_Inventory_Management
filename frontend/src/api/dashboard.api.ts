import { request } from "./client";
import { normalizeDashboard, type ApiDashboard } from "./normalizers";
export const getDashboard = async () =>
  normalizeDashboard(await request<ApiDashboard>("/dashboard"));
