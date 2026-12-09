import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = process.cwd();
const SRC = join(ROOT, "src");
const OUT = join(SRC, "generated", "judge-fingerprints.ts");
const JUDGES = [join(SRC, "lib", "competition", "rules.ts"), join(SRC, "lib", "missions"), join(SRC, "server")];
const SKIP = /\.test\.tsx?$|[\\/]testing\.ts$/;
const IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm;
const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx", ".json"];

function sources(path: string): string[] {
  if (!statSync(path).isDirectory()) return SKIP.test(path) ? [] : [path];
  return readdirSync(path).flatMap((name) => sources(join(path, name)));
}

function resolveImport(from: string, spec: string) {
  const base = spec.startsWith("@/") ? join(SRC, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(from), spec) : null;
  if (!base) return null;
  for (const extension of EXTENSIONS) {
    const candidate = base + extension;
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function importsOf(file: string) {
  const text = readFileSync(file, "utf8");
  return [...text.matchAll(IMPORT)].map((match) => resolveImport(file, match[1])).filter((path): path is string => path !== null);
}

function gameOf(file: string) {
  const parts = relative(SRC, file).split(/[\\/]/);
  return parts[0] === "games" && parts.length > 2 ? parts[1] : null;
}

function closure(entries: readonly string[]) {
  const seen = new Set<string>();
  const stack = [...entries];
  while (stack.length) {
    const file = stack.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    stack.push(...importsOf(file));
  }
  return [...seen].sort();
}

function digest(files: readonly string[]) {
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(relative(ROOT, file).split(/[\\/]/).join("/"));
    hash.update("\n");
    hash.update(readFileSync(file, "utf8").replace(/\r\n/g, "\n"));
    hash.update("\n");
  }
  return hash.digest("hex").slice(0, 12);
}

export function judgeFiles() {
  const entries = new Map<string, Set<string>>();
  for (const judge of JUDGES.flatMap(sources)) {
    for (const target of importsOf(judge)) {
      const game = gameOf(target);
      if (!game) continue;
      if (!entries.has(game)) entries.set(game, new Set());
      entries.get(game)!.add(target);
    }
  }
  return new Map([...entries].sort(([a], [b]) => a.localeCompare(b)).map(([game, files]) => [game, closure([...files])]));
}

function main() {
  const files = judgeFiles();
  if (process.argv.includes("--list")) {
    for (const [game, list] of files) console.log(`${game} (${list.length})\n  ${list.map((file) => relative(ROOT, file)).join("\n  ")}`);
    return;
  }
  const lines = [...files].map(([game, list]) => `  "${game}": "${digest(list)}",`);
  const body = `export const JUDGE_FINGERPRINTS: Readonly<Record<string, string>> = {\n${lines.join("\n")}\n};\n`;
  mkdirSync(dirname(OUT), { recursive: true });
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== body) writeFileSync(OUT, body);
}

main();
