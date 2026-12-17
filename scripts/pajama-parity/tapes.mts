import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "playwright";

export type KidId = "deco" | "bruno" | "mila";
export type Policy = "aggressive" | "kiter" | "holder";
export type InputPolicy = "tapWalk" | "tapPick" | "stickAim" | "mouseAim";

export const VIEWPORTS = {
  desktop: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: false, isMobile: false },
  wide: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, hasTouch: false, isMobile: false },
  portrait: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  landscape: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
} as const;
export type ViewportName = keyof typeof VIEWPORTS;

export type Tape = { name: string; level: number; kid: KidId; seed: number; policy: Policy | InputPolicy; viewport?: ViewportName };

export const ARENAS = ["bedroom", "living", "yard", "attic", "christmas"] as const;

const RECIPES: { kid: KidId; policy: Policy; seed: number }[] = [
  { kid: "deco", policy: "aggressive", seed: 11 },
  { kid: "bruno", policy: "kiter", seed: 23 },
  { kid: "mila", policy: "holder", seed: 37 },
  { kid: "deco", policy: "kiter", seed: 41 },
  { kid: "bruno", policy: "aggressive", seed: 53 },
  { kid: "mila", policy: "aggressive", seed: 67 },
];

export const TAPES: Tape[] = ARENAS.flatMap((arena, level) =>
  RECIPES.map((recipe) => ({ name: `${arena}-${recipe.kid}-${recipe.policy}-${recipe.seed}`, level, ...recipe })),
);

const KIDS: KidId[] = ["deco", "bruno", "mila"];

const INPUTS: { key: string; policy: InputPolicy; viewport: ViewportName; seed: number }[] = [
  { key: "walk", policy: "tapWalk", viewport: "portrait", seed: 101 },
  { key: "pick", policy: "tapPick", viewport: "portrait", seed: 211 },
  { key: "stick", policy: "stickAim", viewport: "landscape", seed: 307 },
  { key: "mouse", policy: "mouseAim", viewport: "desktop", seed: 401 },
];

export const INPUT_TAPES: Tape[] = INPUTS.flatMap((entry, i) =>
  ARENAS.map((arena, level) => {
    const kid = KIDS[(level + i) % KIDS.length];
    const seed = entry.seed + level * 2;
    return { name: `input-${entry.key}-${arena}-${kid}-${seed}`, level, kid, seed, policy: entry.policy, viewport: entry.viewport };
  }),
);

export function selectTapes(only: string) {
  const parts = only ? only.split(",") : [];
  const keyboard = TAPES.filter((t) => !only || parts.some((part) => t.name.includes(part)));
  const inputs = INPUT_TAPES.filter((t) => parts.some((part) => part.startsWith("input") && t.name.includes(part)));
  return [...keyboard, ...inputs];
}

export function findTape(name: string) {
  const tape = [...TAPES, ...INPUT_TAPES].find((t) => t.name === name);
  if (!tape) throw new Error(`unknown tape ${name}`);
  return tape;
}

export type Chunk = { rules: string[]; visual: string[]; fulls: Record<string, unknown>; frame: number; finished: boolean };
export type Report = { events: unknown[]; result: unknown; frame: number };
export type Parity = {
  game: unknown;
  ready: () => boolean;
  begin: (options: { level: number; kid: string; seed: number; t0: number; ruleSeed: number | null }) => Promise<boolean>;
  idleLoads: () => Promise<boolean>;
  run: (options: { frames: number; policy: string; fullEvery: number; dt: number; cap: number }) => Chunk;
  report: () => Report;
  headless: () => void;
  setRender: (on: boolean) => void;
  inputReport: () => Record<string, unknown>;
};

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, "..", "..");
export const DRIVER = resolve(HERE, "driver.js");
export const START = /^Jogar( arena 1)?$/;
export const START_ANY = /^(Jogar|Começar|Continuar)/;
export const CAP = 60 * 240;
export const T0 = 1_000_000;
export const DT = 1000 / 60;
export const BROWSER_ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"];

export function option(name: string, fallback: string) {
  const at = process.argv.indexOf(`--${name}`);
  return at >= 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
}

export function positionals(valued: string[]) {
  const out: string[] = [];
  for (let i = 2; i < process.argv.length; i += 1) {
    const arg = process.argv[i];
    if (arg.startsWith("--")) {
      if (valued.includes(arg.slice(2))) i += 1;
    } else out.push(arg);
  }
  return out;
}

export function options(name: string) {
  const out: string[] = [];
  process.argv.forEach((arg, i) => {
    if (arg === `--${name}` && process.argv[i + 1]) out.push(...process.argv[i + 1].split(",").filter(Boolean));
  });
  return out;
}

export function gameSlugs(root = ROOT) {
  const text = readFileSync(resolve(root, "src/games/loaders.ts"), "utf8");
  return [...text.matchAll(/^\s*"([a-z0-9-]+)":\s*\(\)\s*=>\s*import\(/gm)].map((m) => m[1]);
}

export async function openArena(page: Page, url: string) {
  await page.goto(`${url}/play/pajama-war`);
  const intro = page.getByRole("dialog", { name: /tela de apresentação/ });
  await intro.waitFor({ timeout: 90_000 });
  await intro.getByRole("button", { name: START }).click();
  await page.waitForFunction(() => (window as unknown as { __parity: Parity }).__parity.ready(), null, { timeout: 90_000 });
}

export async function beginTape(page: Page, tape: Tape, ruleSeed: number | null = null) {
  await page.evaluate((o) => (window as unknown as { __parity: Parity }).__parity.begin(o), { level: tape.level, kid: tape.kid, seed: tape.seed, t0: T0, ruleSeed });
  await page.evaluate(() => (window as unknown as { __parity: Parity }).__parity.idleLoads());
}
