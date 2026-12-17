import { chromium, type Browser } from "playwright";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import type * as Shared from "./tapes.mts";

const { BROWSER_ARGS, HERE, ROOT, START_ANY, VIEWPORTS, gameSlugs, option, options } = (await import(new URL("./tapes.mts", import.meta.url).href)) as typeof Shared;

type Chunk = { path: string; raw: number; gzip: number; phase: "load" | "play"; hits: string[] };
type Side = { name: string; root: string; url: string; routes: Map<string, Chunk[]>; notes: Map<string, string>; blocked: Map<string, number> };

const roots = [resolve(option("left", ROOT)), resolve(option("right", ROOT))];
const urls = [option("left-url", ""), option("right-url", "")];
const ports = option("ports", "7822,7823").split(",").map(Number);
const sentinels = options("sentinel");
const workers = Number(option("workers", "3"));
const outName = option("out", "bundle");
const list = process.argv.includes("--list");
const prefetch = process.argv.includes("--prefetch");
const KB = 1024;

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

function envFiles(root: string) {
  return readdirSync(root).filter((f) => f.startsWith(".env") && f !== ".env.example");
}

async function serve(root: string, port: number) {
  if (!existsSync(resolve(root, ".next", "BUILD_ID"))) throw new Error(`${root} has no .next build`);
  const found = envFiles(root);
  if (found.length) throw new Error(`${root} has ${found.join(", ")}; start that server yourself without them and pass --left-url/--right-url`);
  if (await fetch(`http://localhost:${port}/`).then(() => true, () => false)) throw new Error(`port ${port} is already in use`);
  const env = { ...process.env, DATABASE_URL: "", COMPETITION_SECRET: "", NEXT_PUBLIC_UMAMI_WEBSITE_ID: "", NEXT_TELEMETRY_DISABLED: "1" };
  const child = spawn(resolve(root, "node_modules", ".bin", "next"), ["start", "-p", String(port)], { cwd: root, env, stdio: "ignore", detached: true });
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 240; i += 1) {
    if (child.exitCode !== null) throw new Error(`next start exited with ${child.exitCode} in ${root}`);
    const ok = await fetch(`${url}/`).then((r) => r.status < 500, () => false);
    if (ok) return { url, child };
    await sleep(500);
  }
  throw new Error(`server for ${root} did not start on ${port}`);
}

function stop(child: ChildProcess | null) {
  if (!child?.pid) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    child.kill("SIGTERM");
  }
}

async function routeChunks(browser: Browser, base: string, route: string) {
  const context = await browser.newContext({ ...VIEWPORTS.desktop, locale: "pt-BR", serviceWorkers: "block" });
  const page = await context.newPage();
  const origin = new URL(base).origin;
  const pending = new Map<string, Promise<Chunk | null>>();
  let phase: Chunk["phase"] = "load";
  let note = "";
  let blocked = 0;
  if (!prefetch) {
    await page.route(/[?&]_rsc=/, (request) => {
      if (!request.request().headers()["next-router-prefetch"]) return request.continue();
      blocked += 1;
      return request.abort();
    });
  }
  page.on("response", (response) => {
    const at = new URL(response.url());
    if (at.origin !== origin || !/\.m?js$/.test(at.pathname) || pending.has(at.pathname)) return;
    const seenIn = phase;
    pending.set(
      at.pathname,
      response.body().then(
        (body) => ({ path: at.pathname, raw: body.length, gzip: gzipSync(body).length, phase: seenIn, hits: sentinels.filter((s) => body.includes(s)) }),
        () => null,
      ),
    );
  });
  try {
    await page.goto(`${base}${route}`, { waitUntil: "load", timeout: 90_000 });
    if (route.startsWith("/play/")) {
      const intro = page.getByRole("dialog", { name: /tela de apresentação/ });
      const shown = await intro.waitFor({ timeout: 90_000 }).then(() => true, () => false);
      if (shown) {
        phase = "play";
        const start = intro.getByRole("button", { name: START_ANY }).first();
        if (await start.count()) await start.click({ timeout: 30_000 }).catch(() => start.click({ force: true, timeout: 10_000 }).catch(() => (note = "start click failed")));
        else note = "no start button";
      } else note = "intro not shown";
    }
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const chunks = (await Promise.all(pending.values())).filter((c): c is Chunk => c !== null);
    return { chunks: chunks.sort((a, b) => (a.path < b.path ? -1 : 1)), note, blocked };
  } finally {
    await context.close();
  }
}

async function collect(side: Side, routes: string[]) {
  const browser = await chromium.launch({ args: BROWSER_ARGS });
  try {
    const queue = [...routes];
    const work = async () => {
      for (let route = queue.shift(); route; route = queue.shift()) {
        const { chunks, note, blocked } = await routeChunks(browser, side.url, route);
        side.routes.set(route, chunks);
        side.blocked.set(route, blocked);
        if (note) side.notes.set(route, note);
      }
    };
    await Promise.all(Array.from({ length: workers }, work));
  } finally {
    await browser.close();
  }
}

const total = (chunks: Chunk[] = [], key: "raw" | "gzip") => chunks.reduce((sum, c) => sum + c[key], 0);
const kb = (bytes: number) => (bytes / KB).toFixed(1);
const signed = (bytes: number) => `${bytes >= 0 ? "+" : ""}${kb(bytes)}`;

function report(sides: Side[], routes: string[]) {
  const [a, b] = sides;
  const lines: string[] = [];
  const detail: string[] = [];
  lines.push(`left  ${a.root} (${a.url})`, `right ${b.root} (${b.url})`, `sizes in KB, gzip at zlib default level; "play" chunks load once the intro is shown and start is pressed; ${prefetch ? "router prefetches allowed (timing dependent)" : "router prefetches of other routes blocked"}`, "");
  const width = Math.max(...routes.map((r) => r.length), 5);
  lines.push(`${"route".padEnd(width)}  ${"L n".padStart(4)} ${"L raw".padStart(9)} ${"L gz".padStart(8)}  ${"R n".padStart(4)} ${"R raw".padStart(9)} ${"R gz".padStart(8)}  ${"d raw".padStart(9)} ${"d gz".padStart(8)}  changed chunks`);
  let sumA = [0, 0];
  let sumB = [0, 0];
  for (const route of routes) {
    const x = a.routes.get(route) ?? [];
    const y = b.routes.get(route) ?? [];
    const onlyA = x.filter((c) => !y.some((d) => d.path === c.path));
    const onlyB = y.filter((c) => !x.some((d) => d.path === c.path));
    sumA = [sumA[0] + total(x, "raw"), sumA[1] + total(x, "gzip")];
    sumB = [sumB[0] + total(y, "raw"), sumB[1] + total(y, "gzip")];
    lines.push(
      `${route.padEnd(width)}  ${String(x.length).padStart(4)} ${kb(total(x, "raw")).padStart(9)} ${kb(total(x, "gzip")).padStart(8)}  ${String(y.length).padStart(4)} ${kb(total(y, "raw")).padStart(9)} ${kb(total(y, "gzip")).padStart(8)}  ${signed(total(y, "raw") - total(x, "raw")).padStart(9)} ${signed(total(y, "gzip") - total(x, "gzip")).padStart(8)}  ${onlyA.length || onlyB.length ? `-${onlyA.length} +${onlyB.length}` : "none"}${[a.notes.get(route), b.notes.get(route)].filter(Boolean).length ? `  (${[a.notes.get(route), b.notes.get(route)].filter(Boolean).join("; ")})` : ""}`,
    );
    if (onlyA.length || onlyB.length) {
      detail.push(`${route}`);
      for (const c of onlyA) detail.push(`  - ${c.path} ${kb(c.raw)} KB raw, ${kb(c.gzip)} KB gzip, ${c.phase}`);
      for (const c of onlyB) detail.push(`  + ${c.path} ${kb(c.raw)} KB raw, ${kb(c.gzip)} KB gzip, ${c.phase}`);
    }
  }
  lines.push(`${"all routes (sum)".padEnd(width)}  ${"".padStart(4)} ${kb(sumA[0]).padStart(9)} ${kb(sumA[1]).padStart(8)}  ${"".padStart(4)} ${kb(sumB[0]).padStart(9)} ${kb(sumB[1]).padStart(8)}  ${signed(sumB[0] - sumA[0]).padStart(9)} ${signed(sumB[1] - sumA[1]).padStart(8)}`);
  if (detail.length) lines.push("", "chunks only on one side (- left, + right):", ...detail);
  const flagged: string[] = [];
  for (const side of sides) for (const route of routes) for (const c of side.routes.get(route) ?? []) if (c.hits.length) flagged.push(`${side.name} ${route} ${c.path} (${c.phase}) contains ${c.hits.map((h) => JSON.stringify(h)).join(", ")}`);
  lines.push("", sentinels.length ? (flagged.length ? `SENTINEL FOUND in ${flagged.length} chunk load(s):` : `no chunk contains ${sentinels.map((s) => JSON.stringify(s)).join(", ")}`) : "no --sentinel given");
  lines.push(...flagged);
  const listing: string[] = [];
  for (const side of sides) {
    listing.push(`${side.name} ${side.root}`);
    for (const route of routes) {
      const chunks = side.routes.get(route) ?? [];
      listing.push(`  ${route} (${chunks.length} chunks, ${kb(total(chunks, "raw"))} KB raw, ${kb(total(chunks, "gzip"))} KB gzip, ${side.blocked.get(route) ?? 0} prefetches blocked)`);
      for (const c of chunks) listing.push(`    ${c.path.padEnd(48)} ${kb(c.raw).padStart(8)} ${kb(c.gzip).padStart(8)}  ${c.phase}${c.hits.length ? `  SENTINEL ${c.hits.join(",")}` : ""}`);
    }
  }
  return { lines, listing, flagged };
}

async function main() {
  const children: ChildProcess[] = [];
  const cleanup = () => children.forEach(stop);
  process.on("SIGINT", () => {
    cleanup();
    process.exit(130);
  });
  try {
    const sides: Side[] = [];
    for (const i of [0, 1]) {
      let url = urls[i];
      if (!url) {
        const server = await serve(roots[i], ports[i]);
        children.push(server.child);
        url = server.url;
      }
      sides.push({ name: i ? "right" : "left", root: roots[i], url, routes: new Map(), notes: new Map(), blocked: new Map() });
    }
    const slugs = [...new Set([...gameSlugs(roots[0]), ...gameSlugs(roots[1]), ...options("games")])];
    const routes = [...slugs.map((s) => `/play/${s}`), ...slugs.map((s) => `/games/${s}`)];
    await Promise.all(sides.map((side) => collect(side, routes)));
    const { lines, listing, flagged } = report(sides, routes);
    console.log(lines.join("\n"));
    if (list) console.log(`\n${listing.join("\n")}`);
    const dir = resolve(HERE, "out", "bundle");
    await mkdir(dir, { recursive: true });
    await writeFile(resolve(dir, `${outName}.txt`), `${lines.join("\n")}\n\n${listing.join("\n")}\n`);
    await writeFile(resolve(dir, `${outName}.json`), JSON.stringify(sides.map((s) => ({ name: s.name, root: s.root, url: s.url, notes: Object.fromEntries(s.notes), blocked: Object.fromEntries(s.blocked), routes: Object.fromEntries(s.routes) })), null, 2));
    console.log(`\nreport: ${resolve(dir, `${outName}.txt`)}`);
    process.exitCode = flagged.length ? 1 : 0;
  } finally {
    cleanup();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
