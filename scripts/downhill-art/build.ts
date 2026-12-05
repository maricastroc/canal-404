import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { arlindoSheet } from "./arlindo";
import { backdropSheet } from "./backdrop";
import { calcadaSheet } from "./calcada";
import { campinhoSheet } from "./campinho";
import { feiraSheet } from "./feira";
import { feirantesSheet } from "./feirantes";
import { kidsSheet } from "./kids";
import { morroSheet } from "./morro";
import { peopleSheet } from "./people";
import { torcidaSheet } from "./torcida";
import { writeArt } from "../sign-art/outline";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "..", "public", "assets", "downhill-derby");

const folders = {
  antena: { ...campinhoSheet(), ...kidsSheet(), ...backdropSheet(), ...morroSheet(), ...peopleSheet(), ...torcidaSheet() },
  feira: { ...feiraSheet(), ...feirantesSheet() },
  arlindo: { ...arlindoSheet(), ...calcadaSheet() },
};

for (const [folder, sheet] of Object.entries(folders)) {
  const out = join(assets, folder);
  mkdirSync(out, { recursive: true });
  for (const [name, svg] of Object.entries(sheet)) writeArt(join(out, `${name}.svg`), svg);
  console.log(`${Object.keys(sheet).length} files in ${out}`);
}
