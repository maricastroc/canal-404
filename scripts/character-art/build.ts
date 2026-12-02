import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const jiti = createJiti(import.meta.url, { jsx: { runtime: "automatic" }, alias: { "@/": `${join(root, "src")}/` } });

async function main() {
  const pajama = await jiti.import<typeof import("./pajama-war")>("./pajama-war.tsx");
  const sheet = pajama.pajamaWarSheet();
  const out = join(root, "public", "assets", "pajama-war");
  for (const [name, svg] of Object.entries(sheet.files)) writeFileSync(join(out, `${name}.svg`), svg);
  writeFileSync(join(root, "src", "games", "pajama-war", "kidArt.ts"), pajama.pajamaWarManifest(sheet));
  console.log(`${Object.keys(sheet.files).length} files in public/assets/pajama-war`);
}

main();
