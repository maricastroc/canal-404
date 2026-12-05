import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { ENGLISH_ART_TEXT } from "../src/lib/art/englishArt";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "public", "assets");
const TEXT = /<text\b([^>]*)>([^<]*)<\/text>/g;
const SQUEEZE = 1.3;
const ROOM: Record<string, number> = { "operation-recess/board-hours": 2.6, "operation-recess/bookcase-mid": 1.5 };

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let written = 0;
  for (const [name, lines] of Object.entries(ENGLISH_ART_TEXT)) {
    const svg = readFileSync(join(assets, `${name}.svg`), "utf8");
    const count = [...svg.matchAll(TEXT)].length;
    if (count !== lines.length) throw new Error(`${name}: ${count} texts, ${lines.length} lines`);
    await page.setContent(`<!doctype html><body>${svg}</body>`);
    const sizes = await page.evaluate((next) => {
      return [...document.querySelectorAll("svg text")].map((el, i) => {
        const t = el as SVGTextElement;
        const before = t.getComputedTextLength();
        const font = parseFloat(getComputedStyle(t).fontSize);
        t.textContent = next[i];
        return { before, after: t.getComputedTextLength(), font, fixed: t.hasAttribute("textLength") };
      });
    }, lines);
    let i = 0;
    const out = svg.replace(TEXT, (_, attrs: string) => {
      const { before, after, font, fixed } = sizes[i];
      const line = lines[i++].replace(/&/g, "&amp;").replace(/</g, "&lt;");
      const room = ROOM[name] ?? 1.03;
      if (!fixed && after > before * room) {
        const ratio = after / (before * room);
        const kept = attrs.replace(/\sfont-size="[^"]*"/, "");
        const size = ratio > SQUEEZE ? ` font-size="${+((font * SQUEEZE) / ratio).toFixed(2)}"` : kept === attrs ? "" : /\sfont-size="[^"]*"/.exec(attrs)![0];
        return `<text${kept}${size} textLength="${+(before * room).toFixed(2)}" lengthAdjust="spacingAndGlyphs">${line}</text>`;
      }
      return `<text${attrs}>${line}</text>`;
    });
    writeFileSync(join(assets, `${name}-en.svg`), out);
    written++;
  }
  await browser.close();
  console.log(`${written} English twins in public/assets`);
}

main();
