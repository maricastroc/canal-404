import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";

rmSync(join(process.cwd(), ".next-desktop"), { recursive: true, force: true });
const fingerprints = spawnSync("npx", ["jiti", "scripts/judge-fingerprints.ts"], { stdio: "inherit", shell: process.platform === "win32" });
if (fingerprints.status !== 0) process.exit(fingerprints.status ?? 1);
const result = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, CANAL404_TARGET: "desktop", NEXT_PUBLIC_UMAMI_ID: "", NEXT_PUBLIC_ONLINE_WS_URL: "" },
});
process.exit(result.status ?? 1);
