import { AuthProvider } from "@/contexts/AuthContext";

/**
 * Layout for auth pages (login, signup).
 * Centered card layout with no sidebar.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Brand header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-blue-600">Jira Clone</h1>
            <p className="mt-2 text-gray-600 text-sm">Project management made simple</p>
          </div>
          {children}
        </div>
      </div>
    </AuthProvider>
  );
}
