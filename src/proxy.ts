import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request: NextRequest) {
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

  // Redirect legacy /dashboard routes to the appropriate tool (preserving query params)
  if (url.pathname === "/dashboard" || url.pathname.startsWith("/dashboard/")) {
    const redirectUrl = new URL(request.url);
    if (url.pathname.startsWith("/dashboard/keyword")) {
      redirectUrl.pathname = "/keywords";
    } else if (url.pathname.startsWith("/dashboard/style")) {
      redirectUrl.pathname = "/styles";
    } else if (url.pathname.startsWith("/dashboard/title")) {
      redirectUrl.pathname = "/title";
    } else if (url.pathname.startsWith("/dashboard/library")) {
      redirectUrl.pathname = "/library";
    } else if (url.pathname.startsWith("/dashboard/upload")) {
      redirectUrl.pathname = "/uploads";
    } else {
      redirectUrl.pathname = "/thumbnail";
    }
    return NextResponse.redirect(redirectUrl);
  }

  // Redirect logged-out users away from protected routes → login
  if (
    !token &&
    (url.pathname.startsWith("/thumbnail") ||
      url.pathname.startsWith("/styles") ||
      url.pathname.startsWith("/keywords") ||
      url.pathname.startsWith("/title") ||
      url.pathname.startsWith("/library") ||
      url.pathname.startsWith("/uploads") ||
      url.pathname.startsWith("/settings") ||
      url.pathname.startsWith("/changelog"))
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
    "/uploads/:path*",
    "/settings/:path*",
    "/changelog",
    "/changelog/:path*",
    "/dashboard",
    "/dashboard/:path*",
  ],
};