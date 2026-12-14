import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { writeArt } from "../sign-art/outline";
import { foodFightCast } from "./food-fight-cast";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const jiti = createJiti(import.meta.url, { jsx: { runtime: "automatic" }, alias: { "@/": `${join(root, "src")}/` } });

async function main() {
  const pajama = await jiti.import<typeof import("./pajama-war")>("./pajama-war.tsx");
  const sheet = pajama.pajamaWarSheet();
  const out = join(root, "public", "assets", "pajama-war");
  for (const [name, svg] of Object.entries(sheet.files)) writeArt(join(out, `${name}.svg`), svg);
  writeFileSync(join(root, "src", "games", "pajama-war", "kidArt.ts"), pajama.pajamaWarManifest(sheet));
  console.log(`${Object.keys(sheet.files).length} files in public/assets/pajama-war`);

  const lunch = await jiti.import<typeof import("./food-fight")>("./food-fight.tsx");
  const lunchSheet = lunch.foodFightSheet();
  for (const [name, svg] of Object.entries(lunchSheet.files)) writeArt(join(root, "public", "assets", "food-fight", `${name}.svg`), svg);
  writeFileSync(join(root, "src", "games", "food-fight", "kidArt.ts"), lunch.foodFightManifest(lunchSheet));
  console.log(`${Object.keys(lunchSheet.files).length} kid files in public/assets/food-fight`);
  const lunchDir = join(root, "public", "assets", "food-fight");
  const cast = foodFightCast(lunchDir);
  for (const [name, svg] of Object.entries(cast)) writeArt(join(lunchDir, `${name}.svg`), svg);
  console.log(`${Object.keys(cast).length} cast files in public/assets/food-fight`);

  const lab = await jiti.import<typeof import("./bad-ideas-lab")>("./bad-ideas-lab.tsx");
  const labSheet = lab.badIdeasLabSheet();
  for (const [name, svg] of Object.entries(labSheet.files)) writeArt(join(root, "public", "assets", "bad-ideas-lab", `${name}.svg`), svg);
  writeFileSync(join(root, "src", "games", "bad-ideas-lab", "kidArt.ts"), lab.badIdeasLabManifest(labSheet));
  console.log(`${Object.keys(labSheet.files).length} kid files in public/assets/bad-ideas-lab`);

  const recess = await jiti.import<typeof import("./operation-recess")>("./operation-recess.tsx");
  const recessSheet = recess.operationRecessSheet();
  for (const [name, svg] of Object.entries(recessSheet.files)) writeArt(join(root, "public", "assets", "operation-recess", `${name}.svg`), svg);
  writeFileSync(join(root, "src", "games", "operation-recess", "kidArt.ts"), recess.operationRecessManifest(recessSheet));
  console.log(`${Object.keys(recessSheet.files).length} kid files in public/assets/operation-recess`);

  const street = await jiti.import<typeof import("./dead-end-street")>("./dead-end-street.tsx");
  const streetSheet = street.deadEndStreetSheet();
  for (const [name, svg] of Object.entries(streetSheet.files)) writeArt(join(root, "public", "assets", "dead-end-street", `${name}.svg`), svg);
  writeFileSync(join(root, "src", "games", "dead-end-street", "kidArt.ts"), street.deadEndStreetManifest(streetSheet));
  console.log(`${Object.keys(streetSheet.files).length} kid files in public/assets/dead-end-street`);

  const derby = await jiti.import<typeof import("./downhill-derby")>("./downhill-derby.tsx");
  const derbySheet = derby.downhillDerbySheet();
  for (const [name, svg] of Object.entries(derbySheet.files)) writeArt(join(root, "public", "assets", "downhill-derby", `${name}.svg`), svg);
  writeFileSync(join(root, "src", "games", "downhill-derby", "kidArt.ts"), derby.downhillDerbyManifest(derbySheet));
  console.log(`${Object.keys(derbySheet.files).length} rider files in public/assets/downhill-derby`);

  const vacation = await jiti.import<typeof import("./off-air-vacation")>("./off-air-vacation.tsx");
  const vacationSheet = vacation.offAirVacationSheet();
  for (const [name, svg] of Object.entries(vacationSheet.files)) writeArt(join(root, "public", "assets", "off-air-vacation", `${name}.svg`), svg);
  console.log(`${Object.keys(vacationSheet.files).length} Déco files in public/assets/off-air-vacation`);
}

main();
