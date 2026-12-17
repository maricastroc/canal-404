import { readdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

type Recording = { tape: { name: string }; frames: number; finished: boolean; rules: string[]; visual: string[]; fulls: Record<string, unknown>; events: unknown[]; result: unknown; errors: string[] };

const HERE = dirname(fileURLToPath(import.meta.url));
const [left = "baseline", right = "candidate"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const strictVisual = process.argv.includes("--visual");
const subset = process.argv.includes("--subset");

async function load(dir: string) {
  const root = resolve(HERE, "out", dir);
  const files = (await readdir(root)).filter((f) => f.endsWith(".json.gz"));
  const map = new Map<string, Recording>();
  for (const file of files) map.set(file.replace(".json.gz", ""), JSON.parse(gunzipSync(await readFile(resolve(root, file))).toString()) as Recording);
  return map;
}

function firstDiff(a: string[], b: string[]) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i += 1) if (a[i] !== b[i]) return i;
  return -1;
}

function paths(a: unknown, b: unknown, at: string, out: string[]) {
  if (out.length >= 12) return;
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a && b && typeof a === "object" && typeof b === "object") {
    const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
    for (const key of keys) paths((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], `${at}.${key}`, out);
    return;
  }
  out.push(`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
}

async function main() {
  const a = await load(left);
  const b = await load(right);
  let failed = 0;
  for (const name of [...new Set([...a.keys(), ...b.keys()])].sort()) {
    const x = a.get(name);
    const y = b.get(name);
    if (!x || !y) {
      if (subset) continue;
      failed += 1;
      console.log(`MISSING ${name} (${x ? right : left})`);
      continue;
    }
    const rule = firstDiff(x.rules, y.rules);
    const view = firstDiff(x.visual, y.visual);
    const sameEvents = JSON.stringify(x.events) === JSON.stringify(y.events);
    const sameResult = JSON.stringify(x.result) === JSON.stringify(y.result);
    const ok = rule < 0 && sameEvents && sameResult && (!strictVisual || view < 0);
    if (!ok) failed += 1;
    console.log(`${ok ? "SAME" : "DIFF"} ${name}: ${x.frames}/${y.frames} frames, rules ${rule < 0 ? "identical" : `differ at frame ${rule + 1}`}, visual ${view < 0 ? "identical" : `differ at frame ${view + 1}`}, events ${sameEvents ? "identical" : "differ"}, result ${sameResult ? "identical" : "differs"}`);
    if (rule >= 0) {
      const checkpoint = Object.keys(x.fulls).map(Number).filter((f) => f >= rule + 1).sort((m, n) => m - n)[0];
      if (checkpoint !== undefined) {
        const out: string[] = [];
        paths(x.fulls[checkpoint], y.fulls[checkpoint], `frame ${checkpoint}`, out);
        for (const line of out) console.log(`    ${line}`);
      }
    }
  }
  console.log(failed ? `${failed} tape(s) differ` : "all tapes identical");
  process.exit(failed ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
