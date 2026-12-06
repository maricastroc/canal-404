import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { P } from "../../src/lib/palette";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "..", "public", "assets", "downhill-derby");

const COVER_HOUSES = ["facade-terrea-lilas", "muro-rosa", "facade-arlindo", "facade-terrea-amarelo", "facade-sobrado-agua"] as const;
const COVER_HOUSE_INK = 1.6;

const TAG = /<[a-z]+\b[^>]*>/g;
const WIDTH = /stroke-width="([\d.]+)"/;
const r2 = (v: number) => Math.round(v * 100) / 100;

function weigh(svg: string, factor: number) {
  return svg.replace(TAG, (tag) => {
    if (!tag.includes(`stroke="${P.ink}"`)) return tag;
    if (!WIDTH.test(tag)) throw new Error(`Ink stroke without a width: ${tag.slice(0, 80)}`);
    return tag.replace(WIDTH, (_, w: string) => `stroke-width="${r2(Number(w) * factor)}"`);
  });
}

const out = join(assets, "cover");
mkdirSync(out, { recursive: true });
for (const name of COVER_HOUSES) {
  const svg = readFileSync(join(assets, "sample", `${name}.svg`), "utf8");
  writeFileSync(join(out, `${name}.svg`), weigh(svg, COVER_HOUSE_INK));
}
console.log(`${COVER_HOUSES.length} files in ${out}`);
