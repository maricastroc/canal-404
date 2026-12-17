import { chromium, type Browser } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

type KidId = "deco" | "bruno" | "mila";
type Policy = "aggressive" | "kiter" | "holder";
type Tape = { name: string; level: number; kid: KidId; seed: number; policy: Policy };

const ARENAS = ["bedroom", "living", "yard", "attic", "christmas"] as const;

const RECIPES: { kid: KidId; policy: Policy; seed: number }[] = [
  { kid: "deco", policy: "aggressive", seed: 11 },
  { kid: "bruno", policy: "kiter", seed: 23 },
  { kid: "mila", policy: "holder", seed: 37 },
  { kid: "deco", policy: "kiter", seed: 41 },
  { kid: "bruno", policy: "aggressive", seed: 53 },
  { kid: "mila", policy: "aggressive", seed: 67 },
];

const TAPES: Tape[] = ARENAS.flatMap((arena, level) =>
  RECIPES.map((recipe) => ({ name: `${arena}-${recipe.kid}-${recipe.policy}-${recipe.seed}`, level, ...recipe })),
);

type Chunk = { rules: string[]; visual: string[]; fulls: Record<string, unknown>; frame: number; finished: boolean };
type Report = { events: unknown[]; result: unknown; frame: number };
type Parity = {
  ready: () => boolean;
  begin: (options: { level: number; kid: string; seed: number; t0: number; ruleSeed: number | null }) => Promise<boolean>;
  idleLoads: () => Promise<boolean>;
  run: (options: { frames: number; policy: string; fullEvery: number; dt: number; cap: number }) => Chunk;
  report: () => Report;
  headless: () => void;
  setRender: (on: boolean) => void;
};

const HERE = dirname(fileURLToPath(import.meta.url));
const DRIVER = resolve(HERE, "driver.js");
const START = /^Jogar( arena 1)?$/;
const CAP = 60 * 240;
const T0 = 1_000_000;
const DT = 1000 / 60;

function option(name: string, fallback: string) {
  const at = process.argv.indexOf(`--${name}`);
  return at >= 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
}

const url = option("url", "http://localhost:7801");
const out = resolve(HERE, "out", option("out", "baseline"));
const only = option("only", "");
const workers = Number(option("workers", "3"));
const verbose = process.argv.includes("--verbose");
const render = process.argv.includes("--render");

const VIEWPORTS = {
  desktop: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: false, isMobile: false },
  wide: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, hasTouch: false, isMobile: false },
  portrait: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  landscape: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
} as const;
type ViewportName = keyof typeof VIEWPORTS;
const SHOT_FRAMES = [40, 120, 600, 1500, 1890, 3390];

const viewportName = option("viewport", "desktop") as ViewportName;
const shots = process.argv.includes("--shots");
const ruleRng = process.argv.includes("--rule-rng");

async function runTape(browser: Browser, tape: Tape) {
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: "pt-BR" });
  await context.addInitScript({ path: DRIVER });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const started = Date.now();
  const suffix = viewportName === "desktop" ? "" : `@${viewportName}`;
  const shotDir = resolve(out, "shots", tape.name);
  try {
    await page.goto(`${url}/play/pajama-war`);
    const intro = page.getByRole("dialog", { name: /tela de apresentação/ });
    await intro.waitFor({ timeout: 90_000 });
    if (verbose) console.log(`  ${tape.name}: intro shown`);
    await intro.getByRole("button", { name: START }).click();
    await page.waitForFunction(() => (window as unknown as { __parity: Parity }).__parity.ready(), null, { timeout: 90_000 });
    await page.evaluate((o) => (window as unknown as { __parity: Parity }).__parity.begin(o), { level: tape.level, kid: tape.kid, seed: tape.seed, t0: T0, ruleSeed: ruleRng ? tape.seed * 7919 : null });
    await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.idleLoads());
    if (!render) await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.headless());
    if (verbose) console.log(`  ${tape.name}: arena created`);
    if (shots) await mkdir(shotDir, { recursive: true });
    const rules: string[] = [];
    const visual: string[] = [];
    const fulls: Record<string, unknown> = {};
    let frame = 0;
    let finished = false;
    const advance = async (frames: number) => {
      const chunk = await page.evaluate((o) => (window as unknown as { __parity: Parity }).__parity.run(o), { frames, policy: tape.policy, fullEvery: 30, dt: DT, cap: CAP });
      rules.push(...chunk.rules);
      visual.push(...chunk.visual);
      Object.assign(fulls, chunk.fulls);
      frame = chunk.frame;
      finished = chunk.finished;
    };
    const capture = async (name: string) => {
      await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.setRender(true));
      await advance(2);
      await page.waitForTimeout(120);
      await page.screenshot({ path: resolve(shotDir, `${viewportName}-${name}.png`) });
      if (!render) await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.setRender(false));
    };
    const targets = shots ? [...SHOT_FRAMES] : [];
    while (!finished && frame < CAP) {
      const next = targets[0];
      const goal = next !== undefined ? Math.min(next - 2, frame + 600) : frame + 600;
      if (goal > frame) await advance(goal - frame);
      if (next !== undefined && !finished && frame >= next - 2) {
        targets.shift();
        await capture(String(next).padStart(4, "0"));
      }
      if (verbose) console.log(`  ${tape.name}: frame ${frame}, ${((Date.now() - started) / 1000).toFixed(1)} s`);
    }
    if (shots) {
      await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.setRender(true));
      await page.waitForTimeout(1500);
      await page.screenshot({ path: resolve(shotDir, `${viewportName}-end.png`) });
    }
    const report = await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.report());
    const record = { tape, viewport: viewportName, frames: rules.length, finished: Boolean(report.result), rules, visual, fulls, events: report.events, result: report.result, errors, ms: Date.now() - started };
    await writeFile(resolve(out, `${tape.name}${suffix}.json.gz`), gzipSync(JSON.stringify(record)));
    return record;
  } finally {
    await context.close();
  }
}

async function main() {
  await mkdir(out, { recursive: true });
  const tapes = TAPES.filter((t) => !only || only.split(",").some((part) => t.name.includes(part)));
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"] });
  const queue = [...tapes];
  const lines: string[] = [];
  const work = async () => {
    for (let tape = queue.shift(); tape; tape = queue.shift()) {
      try {
        const r = await runTape(browser, tape);
        const line = `${tape.name}: ${r.frames} frames, ${r.finished ? "finished" : "capped"}, ${r.errors.length} page errors, ${(r.ms / 1000).toFixed(1)} s`;
        lines.push(line);
        console.log(line);
      } catch (error) {
        const line = `${tape.name}: FAILED ${(error as Error).message.split("\n")[0]}`;
        lines.push(line);
        console.log(line);
      }
    }
  };
  await Promise.all(Array.from({ length: workers }, work));
  await browser.close();
  await writeFile(resolve(out, "summary.txt"), `${url}\n${lines.sort().join("\n")}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
