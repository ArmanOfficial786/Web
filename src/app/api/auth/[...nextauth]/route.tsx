// import NextAuth from "next-auth/next";
// import { authOptions } from "./options";

// const handler = NextAuth(authOptions);
// export { handler as GET, handler as POST };

import NextAuth from "next-auth/next";
import type { NextRequest } from "next/server";
import { authOptions } from "./options";

const authPath = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/auth`;
const nextAuth = NextAuth(authOptions);

type RouteContext = { params: Promise<{ nextauth: string[] }> };

async function handler(req: NextRequest, context: RouteContext) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const protocol =
    req.headers.get("x-forwarded-proto")?.split(",")[0] ?? "http";

  // NextAuth v4 can't parse a relative NEXTAUTH_URL
  process.env.NEXTAUTH_URL = `${protocol}://${host}${authPath}`;

  return nextAuth(req, context);
}

export { handler as GET, handler as POST };
