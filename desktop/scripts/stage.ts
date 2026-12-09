import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const source = join(root, ".next-desktop");
const app = join(root, "desktop", "app");
const target = join(app, "web");

if (!existsSync(join(source, "pt-BR", "index.html"))) {
  console.error("Run npm run desktop:web first.");
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true, filter: (path) => !path.includes(`${join(source, "og")}`) });
writeFileSync(join(app, "desktop-config.json"), `${JSON.stringify({ apiOrigin: process.env.CANAL404_API_ORIGIN ?? null }, null, 2)}\n`);
console.log(`Staged ${target} with apiOrigin=${process.env.CANAL404_API_ORIGIN ?? "none"}`);
