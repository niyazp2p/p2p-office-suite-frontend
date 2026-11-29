import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("p2p_token")?.value;
  const { pathname } = request.nextUrl;

  const isAuthRoute =
    pathname.startsWith("/login") || pathname.startsWith("/reset-password");

  const isProtectedRoute =
    pathname.startsWith("/dashboards") ||
    pathname.startsWith("/hierarchy") ||
    pathname.startsWith("/tasks") ||
    pathname.startsWith("/schedule") ||
    pathname.startsWith("/hr") ||
    pathname.startsWith("/financials");

  // Redirect to dashboard if already logged in and visiting auth routes
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/dashboards", request.url));
  }

  // Redirect to login if unauthenticated and visiting protected routes
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboards/:path*",
    "/hierarchy/:path*",
    "/tasks/:path*",
    "/schedule/:path*",
    "/hr/:path*",
    "/financials/:path*",
    "/login",
    "/reset-password",
  ],
};