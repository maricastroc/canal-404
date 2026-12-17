import { chromium, type Browser } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import type * as Shared from "./tapes.mts";
import type { Parity, Tape, ViewportName } from "./tapes.mts";

const { BROWSER_ARGS, CAP, DRIVER, DT, HERE, START, T0, VIEWPORTS, option, selectTapes } = (await import(new URL("./tapes.mts", import.meta.url).href)) as typeof Shared;

const url = option("url", "http://localhost:7801");
const out = resolve(HERE, "out", option("out", "baseline"));
const only = option("only", "");
const workers = Number(option("workers", "3"));
const verbose = process.argv.includes("--verbose");
const render = process.argv.includes("--render");

const SHOT_FRAMES = [40, 120, 600, 1500, 1890, 3390];

const defaultViewport = option("viewport", "desktop") as ViewportName;
const shots = process.argv.includes("--shots");
const ruleRng = process.argv.includes("--rule-rng");

async function runTape(browser: Browser, tape: Tape) {
  const viewportName = tape.viewport ?? defaultViewport;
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
    if (shots) {
      await mkdir(shotDir, { recursive: true });
      await intro.waitFor({ state: "hidden", timeout: 15_000 }).catch(() => {});
    }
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
    const evidence = tape.viewport ? { input: await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.inputReport()) } : {};
    const record = { tape, viewport: viewportName, frames: rules.length, finished: Boolean(report.result), rules, visual, fulls, events: report.events, result: report.result, errors, ms: Date.now() - started, ...evidence };
    await writeFile(resolve(out, `${tape.name}${suffix}.json.gz`), gzipSync(JSON.stringify(record)));
    return record;
  } finally {
    await context.close();
  }
}

function evidenceLine(input: Record<string, unknown>) {
  const player = input.player as { hits: number; throws: number; kos: number } | null;
  const counts = Object.entries(input)
    .filter(([, value]) => typeof value === "number")
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, value]) => `${key}=${value}`)
    .join(" ");
  return `${counts}${player ? ` hits=${player.hits} throws=${player.throws} kos=${player.kos}` : ""}`;
}

async function main() {
  await mkdir(out, { recursive: true });
  const tapes = selectTapes(only);
  const browser = await chromium.launch({ args: BROWSER_ARGS });
  const queue = [...tapes];
  const lines: string[] = [];
  const work = async () => {
    for (let tape = queue.shift(); tape; tape = queue.shift()) {
      try {
        const r = await runTape(browser, tape);
        const line = `${tape.name}: ${r.frames} frames, ${r.finished ? "finished" : "capped"}, ${r.errors.length} page errors, ${(r.ms / 1000).toFixed(1)} s${"input" in r ? ` | ${r.viewport} ${evidenceLine(r.input as Record<string, unknown>)}` : ""}`;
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
