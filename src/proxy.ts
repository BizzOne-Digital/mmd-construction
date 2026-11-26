import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_AUTH = ["/admin/login", "/admin/reset-password", "/portal/login", "/portal/reset-password"];

/**
 * Optimistic check only: redirects visitors without a session cookie to the right login page.
 * Real authentication and role/project authorization is enforced server-side in every API route.
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (PUBLIC_AUTH.some((p) => pathname === p)) return NextResponse.next();
  if (!req.cookies.get("mmd_session")?.value) {
    const login = pathname.startsWith("/admin") ? "/admin/login" : "/portal/login";
    const url = new URL(login, req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/portal/:path*"] };
