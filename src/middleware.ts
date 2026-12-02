// import { NextResponse } from "next/server";
// import { getToken } from "next-auth/jwt";

// export async function middleware(request: any) {
//   const path = request.nextUrl.pathname;

//   const isPublicPath = path === "/";

//   const token = await getToken({
//     req: request,
//     secret: process.env.NEXTAUTH_SECRET,
//     cookieName: "office-next-auth.session-token",
//   });

//   if (isPublicPath && token) {
//     return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
//   }

//   if (!isPublicPath && !token) {
//     return NextResponse.redirect(new URL("/", request.nextUrl));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     "/",
//     "/dashboard/:path*",
//     "/about",
//     "/home",
//     "/contact",
//     "/reports/:path*",
//     "/master",
//   ],
// };

import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Relative Location: the browser keeps its own host and port, and the base path is added.
function redirectTo(path: string) {
  return new NextResponse(null, {
    status: 307,
    headers: { Location: `${basePath}${path}` },
  });
}

export async function middleware(request: NextRequest) {
  // nextUrl.pathname has the base path stripped
  const isPublicPath = request.nextUrl.pathname === "/";

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: "office-next-auth.session-token",
  });

  if (isPublicPath && token) {
    return redirectTo("/dashboard");
  }

  if (!isPublicPath && !token) {
    return redirectTo("/");
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/about",
    "/home",
    "/contact",
    "/reports/:path*",
    "/master",
  ],
};
