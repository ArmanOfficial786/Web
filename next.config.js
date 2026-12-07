/** @type {import('next').NextConfig} */
const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const basePath = configuredBasePath === "/" ? "" : configuredBasePath;

if (configuredBasePath === "/") {
  process.env.NEXT_PUBLIC_BASE_PATH = basePath;
}

const nextConfig = {
  reactStrictMode: true,
  output: "standalone",

  // basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  basePath: basePath,

  // env: {
  //   NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  // },

  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      canvas: false,
    };

    return config;
  },
};

module.exports = nextConfig;
