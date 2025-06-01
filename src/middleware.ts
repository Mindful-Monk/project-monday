import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
export { default } from "next-auth/middleware";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });
  const url = request.nextUrl;

  // If the user is already signed in, redirect them away from the homepage ('/') and auth routes to '/u'
  // if (token && (url.pathname === "/" || url.pathname.startsWith("/signin") || url.pathname.startsWith("/signup"))) {
  if (token && ( url.pathname.startsWith("/login"))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // If the user is not signed in, restrict access to '/u' and redirect them to '/signin'
  if (!token && (url.pathname.startsWith("/dashboard") ||  url.pathname.startsWith("/library"))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Allow all other requests to proceed
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard", "/dashbaord/:path*", "/library/:path*", "/library"],
};
