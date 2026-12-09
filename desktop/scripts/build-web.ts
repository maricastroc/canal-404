import { spawnSync } from "node:child_process";
import { existsSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const HIDDEN = ["src/app/api", "src/app/robots.ts", "src/app/sitemap.ts"];
const moved: [string, string][] = [];

function hide(path: string) {
  const from = join(root, path);
  if (!existsSync(from)) return;
  const parts = path.split("/");
  const to = join(root, ...parts.slice(0, -1), `_desktop-hidden-${parts.at(-1)}`);
  renameSync(from, to);
  moved.push([to, from]);
}

function restore() {
  for (const [from, to] of moved.reverse()) if (existsSync(from)) renameSync(from, to);
  moved.length = 0;
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    restore();
    process.exit(1);
  });
}

rmSync(join(root, ".next-desktop"), { recursive: true, force: true });
let status = 1;
try {
  HIDDEN.forEach(hide);
  const result = spawnSync("npx", ["next", "build"], { stdio: "inherit", env: { ...process.env, CANAL404_TARGET: "desktop", NEXT_PUBLIC_UMAMI_ID: "" } });
  status = result.status ?? 1;
} finally {
  restore();
}
process.exit(status);
