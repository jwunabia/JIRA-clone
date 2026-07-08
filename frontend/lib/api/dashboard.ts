import { apiRequest } from "./client";
import type { DashboardResponse } from "@/lib/types";

export const dashboardApi = {
  get: () => apiRequest<DashboardResponse>("/api/dashboard"),
};
