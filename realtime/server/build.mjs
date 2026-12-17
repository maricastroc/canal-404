import { build } from "esbuild";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";

await rm("dist", { recursive: true, force: true });
await build({
  entryPoints: ["src/main.ts"],
  outfile: "dist/server.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  external: ["ws"],
  alias: { "@": resolve("../../src") },
  logLevel: "warning",
  legalComments: "none",
});
console.log("built dist/server.mjs");
