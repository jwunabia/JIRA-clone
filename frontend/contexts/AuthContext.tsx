"use client";

/**
 * AuthContext — manages the logged-in user state.
 *
 * Any component can call useAuth() to get:
 *   - user: the logged-in UserResponse (or null)
 *   - login(token, user): store token + update state
 *   - logout(): clear token + redirect to login
 *   - isLoading: true while checking stored token on mount
 */

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { UserResponse } from "@/lib/types";

interface AuthContextValue {
  user: UserResponse | null;
  isLoading: boolean;
  login: (token: string, user: UserResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, check if a token + user are stored from a previous session
  useEffect(() => {
    const token = localStorage.getItem("token");
    const stored = localStorage.getItem("user");
    if (token && stored) {
      try {
        setUser(JSON.parse(stored) as UserResponse);
      } catch {
        // Corrupted data — clear it
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  /**
   * Call this after a successful login/signup API call.
   * Stores the token in localStorage + a cookie (for middleware).
   */
  function login(token: string, userData: UserResponse) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    // Set cookie for the middleware route guard
    document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;
    setUser(userData);
  }

  /**
   * Clears all auth state and redirects to /login.
   */
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // Clear the cookie
    document.cookie = "token=; path=/; max-age=0";
    setUser(null);
    router.push("/login");
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to consume auth state in any client component.
 * Must be used inside <AuthProvider>.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
