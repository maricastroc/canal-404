import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { arlindoSheet } from "./arlindo";
import { arraiaSheet } from "./arraia";
import { backdropSheet } from "./backdrop";
import { bairroSheet } from "./bairro";
import { calcadaSheet } from "./calcada";
import { campinhoSheet } from "./campinho";
import { feiraSheet } from "./feira";
import { fogueirasSheet } from "./fogueiras";
import { feirantesSheet } from "./feirantes";
import { juninaSheet } from "./junina";
import { kidsSheet } from "./kids";
import { moradoresSheet } from "./moradores";
import { morroSheet } from "./morro";
import { natalBackdrop, natalSheet } from "./natal";
import { natalCasasSheet } from "./natalcasas";
import { natalTurmaSheet } from "./natalturma";
import { natalVizinhosSheet } from "./natalvizinhos";
import { natalGenteSheet } from "./natalgente";
import { noiteSheet } from "./noite";
import { obrasSheet } from "./obras";
import { peopleSheet } from "./people";
import { torcidaSheet } from "./torcida";
import { writeArt } from "../sign-art/outline";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "..", "public", "assets", "downhill-derby");

const folders = {
  antena: { ...campinhoSheet(), ...kidsSheet(), ...backdropSheet(), ...morroSheet(), ...peopleSheet(), ...torcidaSheet(), ...bairroSheet(), ...moradoresSheet(), ...obrasSheet() },
  feira: { ...feiraSheet(), ...feirantesSheet() },
  arlindo: { ...arlindoSheet(), ...calcadaSheet() },
  arraia: { ...arraiaSheet(), ...juninaSheet(), ...noiteSheet(), ...fogueirasSheet() },
  christmas: { ...natalSheet(), ...natalBackdrop(), ...natalGenteSheet(), ...natalCasasSheet(), ...natalVizinhosSheet(), ...natalTurmaSheet() },
};

const only = process.argv[2];

for (const [folder, sheet] of Object.entries(folders)) {
  if (only && folder !== only) continue;
  const out = join(assets, folder);
  mkdirSync(out, { recursive: true });
  for (const [name, svg] of Object.entries(sheet)) writeArt(join(out, `${name}.svg`), svg);
  console.log(`${Object.keys(sheet).length} files in ${out}`);
}
