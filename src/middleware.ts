import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  const url = request.nextUrl;

  // Redirect logged-in users away from login → tool
  if (token && url.pathname.startsWith("/login")) {
    return NextResponse.redirect(new URL("/thumbnail", request.url));
  }

  // Redirect logged-in users away from homepage → tool
  // if (token && url.pathname === "/") {
  //   return NextResponse.redirect(new URL("/thumbnail", request.url));
  // }

  // Redirect logged-out users away from protected routes → login
  if (
    !token &&
    (url.pathname.startsWith("/thumbnail") ||
      url.pathname.startsWith("/styles") ||
      url.pathname.startsWith("/keywords") ||
      url.pathname.startsWith("/title") ||
      url.pathname.startsWith("/library") ||
      url.pathname.startsWith("/settings") ||
      url.pathname.startsWith("/changelog") ||
      url.pathname.startsWith("/dashboard")) // keep during transition
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/thumbnail/:path*",
    "/styles/:path*",
    "/keywords/:path*",
    "/title/:path*",
    "/library/:path*",
    "/settings/:path*",
    "/changelog",
    "/changelog/:path*",
    "/dashboard/:path*", // keep during transition period
  ],
};