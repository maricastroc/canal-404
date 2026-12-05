import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "@playwright/test";
import { LINE } from "../../src/games/kit/lines";
import { plan, rewrite, type Job } from "./plan";
import { LINE_RULES, type LineRule } from "./rules";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "..", "public", "assets");

async function applyFile(page: Page, file: string, rule: LineRule) {
  const src = readFileSync(file, "utf8");
  const job: Job = { src, rule: { ...rule, ink: rule.ink ?? LINE.ink }, inner: rule.inner ?? 0 };
  const { edits } = await page.evaluate(plan, job);
  const next = rewrite(src, edits);
  if (next === src) return false;
  writeFileSync(file, next);
  return true;
}

const games = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LINE_RULES);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<html><body></body></html>");
for (const game of games) {
  const rules = LINE_RULES[game];
  if (!rules) throw new Error(`No line rules for ${game}`);
  let changed = 0;
  for (const [name, rule] of Object.entries(rules)) {
    const twin = name.replace(/\.svg$/, "-en.svg");
    for (const rel of [name, twin]) {
      const file = join(assets, game, rel);
      if (existsSync(file) && (await applyFile(page, file, rule))) changed += 1;
    }
  }
  console.log(`${game}: ${changed} files`);
}
await browser.close();
