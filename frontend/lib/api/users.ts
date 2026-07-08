import { apiRequest } from "./client";
import type { UserResponse } from "@/lib/types";

export const usersApi = {
  list: () => apiRequest<UserResponse[]>("/api/users"),
};
