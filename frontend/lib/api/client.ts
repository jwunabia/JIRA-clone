/**
 * Base API client.
 * All API calls go through this — it handles:
 * - Attaching the JWT token to every request
 * - Parsing the response
 * - Throwing on errors so callers don't have to check manually
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/**
 * Get the stored JWT token.
 * We store it in both localStorage (for JS reads) and a cookie (for middleware).
 */
function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  requiresAuth?: boolean;
}

/**
 * Core fetch wrapper.
 * Returns the parsed `data` field from the ApiResponse<T> envelope.
 * Throws an Error with the server's message on failure.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, requiresAuth = true } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (requiresAuth) {
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.message ?? "Something went wrong");
  }

  return json.data as T;
}
