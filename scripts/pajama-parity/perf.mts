import { chromium, type CDPSession, type Page } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type * as Shared from "./tapes.mts";
import type { Chunk, Parity, ViewportName } from "./tapes.mts";

const { BROWSER_ARGS, CAP, DRIVER, DT, HERE, VIEWPORTS, beginTape, findTape, openArena, option, positionals } = (await import(new URL("./tapes.mts", import.meta.url).href)) as typeof Shared;

type PerfWindow = { __parity: Parity & { game: { step: (time: number, delta: number) => void }; input?: { reset?: () => void } }; __stepTimes?: number[] };

const positional = positionals(["left", "right", "tape", "viewport", "seconds", "cpu", "matches", "runs", "out", "gpu"]);
const urls = [positional[0] ?? option("left", "http://localhost:7801"), positional[1] ?? option("right", "http://localhost:7821")];
const tape = findTape(option("tape", "bedroom-bruno-kiter-23"));
const viewport = (tape.viewport ?? option("viewport", "desktop")) as ViewportName;
const seconds = Number(option("seconds", "60"));
const rate = Number(option("cpu", "4"));
const matches = Number(option("matches", "3"));
const runs = Number(option("runs", "1"));
const outName = option("out", "");
const verbose = process.argv.includes("--verbose");
const heapRender = process.argv.includes("--heap-render");
const pace = !process.argv.includes("--no-pace");
const gpu = option("gpu", "hardware");
const GPU_ARGS: Record<string, string[]> = {
  hardware: [...(process.platform === "darwin" ? ["--use-angle=metal"] : []), "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"],
  swiftshader: BROWSER_ARGS,
};

type Sample = { url: string; steps: number; finished: boolean; p50: number; p95: number; max: number; mean: number; heapStart: number; heaps: number[]; matchFrames: number[]; renderer: string; seconds: number };

const MB = 1024 * 1024;

function quantile(sorted: number[], q: number) {
  if (!sorted.length) return NaN;
  const at = (sorted.length - 1) * q;
  const lo = Math.floor(at);
  const hi = Math.ceil(at);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo);
}

async function advance(page: Page, frames: number) {
  return page.evaluate((o) => {
    const chunk = (window as unknown as PerfWindow).__parity.run(o);
    return { frame: chunk.frame, finished: chunk.finished };
  }, { frames, policy: tape.policy, fullEvery: 1_000_000, dt: DT, cap: CAP }) as Promise<Pick<Chunk, "frame" | "finished">>;
}

async function paced(page: Page, frames: number) {
  return page.evaluate(async (o) => {
    const parity = (window as unknown as PerfWindow).__parity;
    let state = { frame: 0, finished: false };
    for (let i = 0; i < o.frames; i += 1) {
      if (o.pace) await new Promise((done) => requestAnimationFrame(() => done(null)));
      const chunk = parity.run({ frames: 1, policy: o.policy, fullEvery: o.fullEvery, dt: o.dt, cap: o.cap });
      state = { frame: chunk.frame, finished: chunk.finished };
      if (state.finished) break;
    }
    return state;
  }, { frames, pace, policy: tape.policy, fullEvery: 1_000_000, dt: DT, cap: CAP });
}

async function finish(page: Page) {
  let state = { frame: 0, finished: false };
  while (!state.finished && state.frame < CAP) state = await advance(page, 600);
  return state;
}

async function heapUsed(cdp: CDPSession) {
  await cdp.send("HeapProfiler.collectGarbage");
  await cdp.send("HeapProfiler.collectGarbage");
  const usage = await cdp.send("Runtime.getHeapUsage");
  return usage.usedSize;
}

async function measure(url: string): Promise<Sample> {
  const started = Date.now();
  const browser = await chromium.launch({ args: GPU_ARGS[gpu] ?? BROWSER_ARGS });
  try {
    const context = await browser.newContext({ ...VIEWPORTS[viewport], locale: "pt-BR" });
    await context.addInitScript({ path: DRIVER });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("HeapProfiler.enable");
    await openArena(page, url);
    const renderer = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl");
      const info = gl?.getExtension("WEBGL_debug_renderer_info");
      return gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "unknown";
    });
    await beginTape(page, tape);
    const heapStart = await heapUsed(cdp);
    await page.evaluate(() => {
      const w = window as unknown as PerfWindow;
      const game = w.__parity.game;
      const step = game.step;
      const times: number[] = [];
      w.__stepTimes = times;
      game.step = function (this: unknown, time: number, delta: number) {
        const at = performance.now();
        try {
          return step.call(this, time, delta);
        } finally {
          times.push(performance.now() - at);
        }
      };
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    const goal = Math.round((seconds * 1000) / DT);
    let state = { frame: 0, finished: false };
    while (!state.finished && state.frame < goal) {
      state = await paced(page, Math.min(120, goal - state.frame));
      if (verbose) console.log(`  ${url}: frame ${state.frame}`);
    }
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    const times = await page.evaluate(() => {
      const w = window as unknown as PerfWindow;
      delete (w.__parity.game as { step?: unknown }).step;
      return w.__stepTimes ?? [];
    });
    const timedFinished = state.finished;
    if (!heapRender) await page.evaluate(() => (window as unknown as PerfWindow).__parity.setRender(false));
    const matchFrames: number[] = [];
    const heaps: number[] = [];
    if (!state.finished) state = await finish(page);
    matchFrames.push(state.frame);
    heaps.push(await heapUsed(cdp));
    for (let m = 2; m <= matches; m += 1) {
      await page.evaluate(() => (window as unknown as PerfWindow).__parity.input?.reset?.());
      await beginTape(page, tape);
      state = await finish(page);
      matchFrames.push(state.frame);
      heaps.push(await heapUsed(cdp));
      if (verbose) console.log(`  ${url}: match ${m} done at frame ${state.frame}`);
    }
    const sorted = [...times].sort((a, b) => a - b);
    return {
      url,
      steps: times.length,
      finished: timedFinished,
      p50: quantile(sorted, 0.5),
      p95: quantile(sorted, 0.95),
      max: sorted[sorted.length - 1] ?? NaN,
      mean: times.reduce((a, b) => a + b, 0) / Math.max(1, times.length),
      heapStart,
      heaps,
      matchFrames,
      renderer,
      seconds: (Date.now() - started) / 1000,
    };
  } finally {
    await browser.close();
  }
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return quantile(sorted, 0.5);
}

function merge(samples: Sample[]): Sample {
  if (samples.length === 1) return samples[0];
  const pick = (f: (s: Sample) => number) => median(samples.map(f));
  return {
    ...samples[0],
    steps: pick((s) => s.steps),
    p50: pick((s) => s.p50),
    p95: pick((s) => s.p95),
    max: pick((s) => s.max),
    mean: pick((s) => s.mean),
    heapStart: pick((s) => s.heapStart),
    heaps: samples[0].heaps.map((_, i) => pick((s) => s.heaps[i])),
    seconds: samples.reduce((a, s) => a + s.seconds, 0),
  };
}

function row(name: string, a: number, b: number, digits: number, unit: string) {
  const delta = b - a;
  const pct = a ? ` (${delta >= 0 ? "+" : ""}${((delta / a) * 100).toFixed(1)}%)` : "";
  const fmt = (v: number) => (Number.isFinite(v) ? v.toFixed(digits) : "n/a").padStart(16);
  return `${name.padEnd(26)}${fmt(a)}${fmt(b)}${`${delta >= 0 ? "+" : ""}${delta.toFixed(digits)}${unit}${pct}`.padStart(22)}`;
}

async function main() {
  const collected: Sample[][] = [[], []];
  for (let r = 0; r < runs; r += 1) {
    for (const side of r % 2 ? [1, 0] : [0, 1]) {
      const sample = await measure(urls[side]);
      collected[side].push(sample);
      console.log(`run ${r + 1} ${urls[side]}: ${sample.steps} steps, p50 ${sample.p50.toFixed(2)} ms, p95 ${sample.p95.toFixed(2)} ms, max ${sample.max.toFixed(2)} ms, heap after ${matches} matches ${(sample.heaps[sample.heaps.length - 1] / MB).toFixed(1)} MB, ${sample.seconds.toFixed(0)} s`);
    }
  }
  const [a, b] = collected.map(merge);
  const lines = [
    `tape ${tape.name} (${viewport}), rendering on, CPU ${rate}x for ${seconds} s of match (${a.steps}/${b.steps} steps, ${pace ? "one step per animation frame" : "steps back to back"}); heap after ${matches} matches in one page, rendering ${heapRender ? "on" : "stubbed after the timed part"}, no throttling; ${runs} run(s) per side${runs > 1 ? " (medians)" : ""}`,
    `${"".padEnd(26)}${urls[0].replace(/^https?:\/\//, "").padStart(16)}${urls[1].replace(/^https?:\/\//, "").padStart(16)}${"delta".padStart(22)}`,
    row("g.step p50 (ms)", a.p50, b.p50, 3, " ms"),
    row("g.step p95 (ms)", a.p95, b.p95, 3, " ms"),
    row("g.step max (ms)", a.max, b.max, 3, " ms"),
    row("g.step mean (ms)", a.mean, b.mean, 3, " ms"),
    row("heap at start (MB)", a.heapStart / MB, b.heapStart / MB, 2, " MB"),
    ...a.heaps.map((h, i) => row(`heap after match ${i + 1} (MB)`, h / MB, b.heaps[i] / MB, 2, " MB")),
    row(`heap growth 1->${matches} (MB)`, (a.heaps[a.heaps.length - 1] - a.heaps[0]) / MB, (b.heaps[b.heaps.length - 1] - b.heaps[0]) / MB, 2, " MB"),
    `match frames: ${a.matchFrames.join("/")} vs ${b.matchFrames.join("/")}${a.finished || b.finished ? " (timed match ended before the time budget)" : ""}`,
    `WebGL: ${a.renderer}`,
  ];
  console.log(lines.join("\n"));
  if (outName) {
    const dir = resolve(HERE, "out", "perf");
    await mkdir(dir, { recursive: true });
    await writeFile(resolve(dir, `${outName}.json`), JSON.stringify({ tape, viewport, rate, seconds, matches, runs, urls, samples: collected }, null, 2));
    await writeFile(resolve(dir, `${outName}.txt`), `${lines.join("\n")}\n`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
