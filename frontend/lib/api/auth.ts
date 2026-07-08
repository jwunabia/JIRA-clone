import { apiRequest } from "./client";
import type { AuthResponse, UserResponse } from "@/lib/types";

export interface SignupData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authApi = {
  signup: (data: SignupData) =>
    apiRequest<AuthResponse>("/api/auth/signup", {
      method: "POST",
      body: data,
      requiresAuth: false,
    }),

  login: (data: LoginData) =>
    apiRequest<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: data,
      requiresAuth: false,
    }),

  getMe: () => apiRequest<UserResponse>("/api/auth/me"),
};
