import { NextRequest, NextResponse } from "next/server";

/**
 * Middleware runs before every request.
 * It protects all routes under /(app) by checking for a stored token.
 *
 * Public routes (no token needed): /login, /signup
 * Protected routes (token required): everything else
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public paths that don't require authentication
  const publicPaths = ["/login", "/signup"];
  const isPublicPath = publicPaths.includes(pathname);

  // Read token from cookie (we'll store it there on login)
  const token = request.cookies.get("token")?.value;

  // Not logged in and trying to access a protected page → redirect to login
  if (!isPublicPath && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname); // remember where they were going
    return NextResponse.redirect(loginUrl);
  }

  // Already logged in and trying to access login/signup → redirect to dashboard
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// Only run middleware on app pages (not on API routes, static files, etc.)
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
