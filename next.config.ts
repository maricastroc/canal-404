import type { NextConfig } from "next";

const desktop = process.env.CANAL404_TARGET === "desktop";

const webRouting: Pick<NextConfig, "redirects" | "rewrites"> = {
  async redirects() {
    return [
      { source: "/pt-BR", destination: "/", permanent: true },
      { source: "/pt-BR/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/", destination: "/pt-BR" },
        { source: "/:segment((?!(?:en|pt-BR)(?:/|$))[^/]+)/:rest*", destination: "/pt-BR/:segment/:rest*" },
      ],
      fallback: [],
    };
  },
};

const WEB_ONLY = ["web.tsx", "web.ts"];
const PAGES = ["tsx", "ts", "jsx", "js"];

const nextConfig: NextConfig = {
  pageExtensions: desktop ? PAGES : [...WEB_ONLY, ...PAGES],
  experimental: {
    turbopackChunking: { minChunkSize: 20000 },
    globalNotFound: true,
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(desktop ? { output: "export", trailingSlash: true, distDir: ".next-desktop" } : webRouting),
};

export default nextConfig;
