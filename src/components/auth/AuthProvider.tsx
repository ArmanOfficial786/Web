"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";

const authBasePath = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/auth`;

export default function AuthProvider({ children }: { children: ReactNode }) {
  return <SessionProvider basePath={authBasePath}>{children}</SessionProvider>;
}
