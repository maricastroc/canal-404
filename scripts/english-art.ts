import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { ENGLISH_ART_TEXT } from "../src/lib/art/englishArt";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "public", "assets");
const TEXT = /<text\b([^>]*)>([^<]*)<\/text>/g;
const SQUEEZE = 1.3;
const ROOM = 1.03;
const signArt = join(here, "sign-art", "src");

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let written = 0;
  for (const [name, lines] of Object.entries(ENGLISH_ART_TEXT)) {
    if (existsSync(join(signArt, `${name}.svg`))) continue;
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
      if (!fixed && after > before * ROOM) {
        const ratio = after / (before * ROOM);
        const kept = attrs.replace(/\sfont-size="[^"]*"/, "");
        const size = ratio > SQUEEZE ? ` font-size="${+((font * SQUEEZE) / ratio).toFixed(2)}"` : kept === attrs ? "" : /\sfont-size="[^"]*"/.exec(attrs)![0];
        return `<text${kept}${size} textLength="${+(before * ROOM).toFixed(2)}" lengthAdjust="spacingAndGlyphs">${line}</text>`;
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
