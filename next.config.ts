import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { NextConfig } from "next";

const desktop = process.env.CANAL404_TARGET === "desktop";
const homolog = process.env.CANAL404_TARGET === "homolog";
const ASSETS = join(process.cwd(), "public", "assets");

function artVersion() {
  const hash = createHash("sha256");
  const walk = (dir: string) => {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else hash.update(relative(ASSETS, path)).update(readFileSync(path));
    }
  };
  walk(ASSETS);
  return hash.digest("hex").slice(0, 12);
}

const artBase = !desktop && process.env.NODE_ENV === "production" ? `/art/${artVersion()}` : "";

const webRouting: Pick<NextConfig, "headers" | "redirects" | "rewrites"> = {
  async headers() {
    return [{ source: "/art/:version/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  async redirects() {
    return [
      { source: "/pt-BR", destination: "/", permanent: true },
      { source: "/pt-BR/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/art/:version/assets/:path*", destination: "/assets/:path*" }],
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
  env: { ART_BASE: artBase },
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
  ...(homolog ? { output: "standalone", distDir: ".next-homolog", outputFileTracingRoot: process.cwd() } : {}),
};

export default nextConfig;
