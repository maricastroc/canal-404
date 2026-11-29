import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { backdropSheet } from "./backdrop";
import { campinhoSheet } from "./campinho";
import { kidsSheet } from "./kids";
import { morroSheet } from "./morro";
import { peopleSheet } from "./people";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "..", "public", "assets", "downhill-derby", "antena");

const sheet = { ...campinhoSheet(), ...kidsSheet(), ...backdropSheet(), ...morroSheet(), ...peopleSheet() };
mkdirSync(out, { recursive: true });
for (const [name, svg] of Object.entries(sheet)) writeFileSync(join(out, `${name}.svg`), svg);
console.log(`${Object.keys(sheet).length} files in ${out}`);
