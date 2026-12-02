// import type { AuthOptions, User } from "next-auth";
// import Credentials from "next-auth/providers/credentials";
// import type { LoginRequest } from "../../../../../types/api/api";
// import { Api } from "../../../../../types/api/api";

// const authApiUrl =
//   process.env.NEXT_PUBLIC_AUTH_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
// const authApi = new Api({ baseURL: authApiUrl });

// export const authOptions: AuthOptions = {
//   callbacks: {
//     async signIn({ user }) {
//       if (user === null) {
//         throw new Error("Invalid Credentials");
//       }
//       return true;
//     },
//     async redirect({ url, baseUrl }) {
//       if (url.startsWith("/")) {
//         return `${baseUrl}${url}`;
//       }
//       if (new URL(url).origin === baseUrl) {
//         return url;
//       }
//       return `${baseUrl}/dashboard`;
//     },
//     async jwt({ token, user }) {
//       if (user) {
//         token.accessToken = user.token;
//         token.user = {
//           id: user.id,
//           name: user.name,
//           userName: user.userName,
//           email: user.email,
//           officeId: user.officeId,
//           branchName: user.branchName,
//         };
//       }
//       return token;
//     },
//     async session({ session, token }) {
//       session.accessToken = token.accessToken as string;
//       session.user = token.user as User;
//       return session;
//     },
//   },
//   providers: [
//     Credentials({
//       name: "Welcome Back",
//       type: "credentials",
//       credentials: {
//         email: {
//           label: "Email",
//           type: "email",
//           placeholder: "Enter your email",
//         },
//         password: {
//           label: "Password",
//           type: "password",
//         },
//         companyId: {
//           label: "Company ID",
//           type: "number",
//         },
//       },
//       async authorize(credentials) {
//         try {
//           if (
//             !credentials?.email ||
//             !credentials.password ||
//             !credentials.companyId
//           ) {
//             return null;
//           }

//           const loginPayload: LoginRequest = {
//             email: credentials.email.trim(),
//             password: credentials.password,
//             companyId: Number(credentials.companyId),
//           };
//           const response = await authApi.api.authLoginCreate(loginPayload, {
//             secure: false,
//           });
//           const loginResponse = response.data;

//           if (!loginResponse.token || loginResponse.userId == null) {
//             return null;
//           }

//           return {
//             id: String(loginResponse.userId),
//             name: loginResponse.fullName,
//             email: loginResponse.email ?? loginPayload.email,
//             userName: loginResponse.email ?? loginPayload.email,
//             token: loginResponse.token,
//             officeId: loginResponse.officeId,
//             branchName: loginResponse.branchName,
//           } as User;
//         } catch (err: unknown) {
//           const error = err as {
//             response?: { data?: { message?: string; title?: string } };
//             message?: string;
//           };
//           const message =
//             error.response?.data?.message ??
//             error.response?.data?.title ??
//             error.message ??
//             "Authentication request failed";

//           console.error(
//             "Authorization error:",
//             error.response?.data ?? error.message ?? err,
//           );
//           throw new Error(message);
//         }
//       },
//     }),
//   ],
//   pages: {
//     signIn: "/login",
//   },
//   cookies: {
//     sessionToken: {
//       name: "office-next-auth.session-token",
//       options: {
//         sameSite: "lax",
//         path: "/",
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//       },
//     },
//     callbackUrl: {
//       name: "office-next-auth.callback-url",
//       options: {
//         sameSite: "lax",
//         path: "/",
//       },
//     },
//     csrfToken: {
//       name: "office-next-auth.csrf-token",
//       options: {
//         sameSite: "lax",
//         path: "/",
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//       },
//     },
//   },
//   session: {
//     strategy: "jwt",
//     maxAge: 30 * 60,
//   },
//   secret: process.env.NEXTAUTH_SECRET,
// };

// import type { AuthOptions, User } from "next-auth";
// import Credentials from "next-auth/providers/credentials";
// import type { LoginRequest } from "../../../../../types/api/api";
// import { Api } from "../../../../../types/api/api";

// const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
// const useSecureCookies = process.env.AUTH_SECURE_COOKIES === "true";

// // Server-side requests need an absolute URL
// const apiUrl =
//   process.env.NEXT_PUBLIC_AUTH_API_URL || process.env.NEXT_PUBLIC_API_URL;

// if (!apiUrl) {
//   throw new Error("NEXT_PUBLIC_AUTH_API_URL or NEXT_PUBLIC_API_URL is not set");
// }

// // Server-side requests need an absolute URL
// const authApiUrl = new URL(
//   apiUrl,
//   process.env.INTERNAL_API_ORIGIN || "http://localhost",
// ).toString();

// const authApi = new Api({ baseURL: authApiUrl });

// export const authOptions: AuthOptions = {
//   callbacks: {
//     async signIn({ user }) {
//       if (user === null) {
//         throw new Error("Invalid Credentials");
//       }
//       return true;
//     },
//     async redirect({ url, baseUrl }) {
//       const origin = new URL(baseUrl).origin;

//       if (url.startsWith("/") && !url.startsWith("//")) {
//         const hasBasePath = url === basePath || url.startsWith(`${basePath}/`);
//         return `${origin}${hasBasePath ? "" : basePath}${url}`;
//       }
//       if (new URL(url).origin === origin) {
//         return url;
//       }
//       return `${origin}${basePath}/dashboard`;
//     },
//     async jwt({ token, user }) {
//       if (user) {
//         token.accessToken = user.token;
//         token.user = {
//           id: user.id,
//           name: user.name,
//           userName: user.userName,
//           email: user.email,
//           officeId: user.officeId,
//           branchName: user.branchName,
//         };
//       }
//       return token;
//     },
//     async session({ session, token }) {
//       session.accessToken = token.accessToken as string;
//       session.user = token.user as User;
//       return session;
//     },
//   },
//   providers: [
//     Credentials({
//       name: "Welcome Back",
//       type: "credentials",
//       credentials: {
//         email: {
//           label: "Email",
//           type: "email",
//           placeholder: "Enter your email",
//         },
//         password: { label: "Password", type: "password" },
//         companyId: { label: "Company ID", type: "number" },
//       },
//       async authorize(credentials) {
//         try {
//           if (
//             !credentials?.email ||
//             !credentials.password ||
//             !credentials.companyId
//           ) {
//             return null;
//           }

//           const loginPayload: LoginRequest = {
//             email: credentials.email.trim(),
//             password: credentials.password,
//             companyId: Number(credentials.companyId),
//           };
//           const response = await authApi.api.authLoginCreate(loginPayload, {
//             secure: false,
//           });
//           const loginResponse = response.data;

//           if (!loginResponse.token || loginResponse.userId == null) {
//             return null;
//           }

//           return {
//             id: String(loginResponse.userId),
//             name: loginResponse.fullName,
//             email: loginResponse.email ?? loginPayload.email,
//             userName: loginResponse.email ?? loginPayload.email,
//             token: loginResponse.token,
//             officeId: loginResponse.officeId,
//             branchName: loginResponse.branchName,
//           } as User;
//         } catch (err: unknown) {
//           const error = err as {
//             response?: { data?: { message?: string; title?: string } };
//             message?: string;
//           };
//           const message =
//             error.response?.data?.message ??
//             error.response?.data?.title ??
//             error.message ??
//             "Authentication request failed";

//           console.error(
//             "Authorization error:",
//             error.response?.data ?? error.message ?? err,
//           );
//           throw new Error(message);
//         }
//       },
//     }),
//   ],
//   pages: {
//     signIn: `${basePath}/login`,
//   },
//   cookies: {
//     sessionToken: {
//       name: "office-next-auth.session-token",
//       options: {
//         sameSite: "lax",
//         path: "/",
//         httpOnly: true,
//         secure: useSecureCookies,
//       },
//     },
//     callbackUrl: {
//       name: "office-next-auth.callback-url",
//       options: { sameSite: "lax", path: "/", secure: useSecureCookies },
//     },
//     csrfToken: {
//       name: "office-next-auth.csrf-token",
//       options: {
//         sameSite: "lax",
//         path: "/",
//         httpOnly: true,
//         secure: useSecureCookies,
//       },
//     },
//   },
//   session: {
//     strategy: "jwt",
//     maxAge: 30 * 60,
//   },
//   secret: process.env.NEXTAUTH_SECRET,
// };
import type { AuthOptions, User } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { LoginRequest } from "../../../../../types/api/api";
import { Api } from "../../../../../types/api/api";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const useSecureCookies = process.env.AUTH_SECURE_COOKIES === "true";

const apiUrl =
  process.env.NEXT_PUBLIC_AUTH_API_URL || process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("NEXT_PUBLIC_AUTH_API_URL or NEXT_PUBLIC_API_URL is not set");
}

const allowedHosts = (process.env.ALLOWED_HOSTS ?? "localhost,127.0.0.1")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

// Origin of the current request (any port). Falls back to INTERNAL_API_ORIGIN.
function requestOrigin(headers?: Record<string, unknown>): string {
  const first = (v: unknown) =>
    String(v ?? "")
      .split(",")[0]
      .trim();
  const host = first(headers?.["x-forwarded-host"]) || first(headers?.host);
  const proto = first(headers?.["x-forwarded-proto"]) || "http";
  const hostname = host.split(":")[0];

  return host && allowedHosts.includes(hostname)
    ? `${proto}://${host}`
    : process.env.INTERNAL_API_ORIGIN || "http://localhost";
}

export const authOptions: AuthOptions = {
  callbacks: {
    async signIn({ user }) {
      if (user === null) {
        throw new Error("Invalid Credentials");
      }
      return true;
    },
    // Always returns an absolute URL (required by signIn with redirect: false).
    async redirect({ url, baseUrl }) {
      const origin = new URL(baseUrl).origin;
      const withBase = (p: string) =>
        p === basePath || p.startsWith(`${basePath}/`) ? p : `${basePath}${p}`;

      if (url.startsWith("/") && !url.startsWith("//")) {
        return `${origin}${withBase(url)}`;
      }
      try {
        // Keep the browser's own host and port when the hostname is allowed.
        if (allowedHosts.includes(new URL(url).hostname)) {
          return url;
        }
      } catch {
        // fall through
      }
      return `${origin}${basePath}/dashboard`;
    },
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.token;
        token.user = {
          id: user.id,
          name: user.name,
          userName: user.userName,
          email: user.email,
          officeId: user.officeId,
          branchName: user.branchName,
        };
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.user = token.user as User;
      return session;
    },
  },
  providers: [
    Credentials({
      name: "Welcome Back",
      type: "credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "Enter your email",
        },
        password: { label: "Password", type: "password" },
        companyId: { label: "Company ID", type: "number" },
      },
      async authorize(credentials, req) {
        try {
          if (
            !credentials?.email ||
            !credentials.password ||
            !credentials.companyId
          ) {
            return null;
          }

          const authApi = new Api({
            baseURL: new URL(apiUrl, requestOrigin(req?.headers)).toString(),
          });

          const loginPayload: LoginRequest = {
            email: credentials.email.trim(),
            password: credentials.password,
            companyId: Number(credentials.companyId),
          };
          const response = await authApi.api.authLoginCreate(loginPayload, {
            secure: false,
          });
          const loginResponse = response.data;

          if (!loginResponse.token || loginResponse.userId == null) {
            return null;
          }

          return {
            id: String(loginResponse.userId),
            name: loginResponse.fullName,
            email: loginResponse.email ?? loginPayload.email,
            userName: loginResponse.email ?? loginPayload.email,
            token: loginResponse.token,
            officeId: loginResponse.officeId,
            branchName: loginResponse.branchName,
          } as User;
        } catch (err: unknown) {
          const error = err as {
            response?: { data?: { message?: string; title?: string } };
            message?: string;
          };
          const message =
            error.response?.data?.message ??
            error.response?.data?.title ??
            error.message ??
            "Authentication request failed";

          console.error(
            "Authorization error:",
            error.response?.data ?? error.message ?? err,
          );
          throw new Error(message);
        }
      },
    }),
  ],
  pages: {
    signIn: `${basePath}/login`,
  },
  cookies: {
    sessionToken: {
      name: "office-next-auth.session-token",
      options: {
        sameSite: "lax",
        path: "/",
        httpOnly: true,
        secure: useSecureCookies,
      },
    },
    callbackUrl: {
      name: "office-next-auth.callback-url",
      options: { sameSite: "lax", path: "/", secure: useSecureCookies },
    },
    csrfToken: {
      name: "office-next-auth.csrf-token",
      options: {
        sameSite: "lax",
        path: "/",
        httpOnly: true,
        secure: useSecureCookies,
      },
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};
