import { redirect } from "next/navigation";

/**
 * Root page — just redirects to /dashboard.
 * If not logged in, middleware will redirect to /login instead.
 */
export default function HomePage() {
  redirect("/dashboard");
}
