import { chromium, type Browser } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type * as Shared from "./tapes.mts";
import type { ViewportName } from "./tapes.mts";

const { BROWSER_ARGS, HERE, ROOT, START_ANY, VIEWPORTS, gameSlugs, option, options } = (await import(new URL("./tapes.mts", import.meta.url).href)) as typeof Shared;

const url = option("url", "http://localhost:7821");
const forbid = new RegExp(option("forbid", "online"), "i");
const sentinels = options("sentinel").length ? options("sentinel") : ["aim-reticle-ink"];
const home = option("game", "pajama-war");
const viewport = option("viewport", "desktop") as ViewportName;
const playMs = Number(option("play-ms", "6000"));
const workers = Number(option("workers", "3"));
const slugs = options("games").length ? options("games") : gameSlugs(resolve(option("root", ROOT)));
const outName = option("out", "");

type Check = { slug: string; sockets: string[]; forbidden: string[]; sentinelChunks: string[]; scripts: number; requests: number; note: string };

async function check(browser: Browser, slug: string): Promise<Check> {
  const context = await browser.newContext({ ...VIEWPORTS[viewport], locale: "pt-BR", serviceWorkers: "block" });
  const page = await context.newPage();
  const origin = new URL(url).origin;
  const sockets: string[] = [];
  const forbidden: string[] = [];
  const bodies: Promise<string | null>[] = [];
  let requests = 0;
  let scripts = 0;
  let note = "";
  page.on("websocket", (ws) => sockets.push(ws.url()));
  context.on("request", (request) => {
    requests += 1;
    if (forbid.test(request.url())) forbidden.push(request.url());
  });
  page.on("response", (response) => {
    const at = new URL(response.url());
    if (at.origin !== origin || !/\.m?js$/.test(at.pathname)) return;
    scripts += 1;
    bodies.push(response.body().then((body) => (sentinels.some((s) => body.includes(s)) ? `${at.pathname} contains ${sentinels.filter((s) => body.includes(s)).map((s) => JSON.stringify(s)).join(", ")}` : null), () => null));
  });
  try {
    await page.goto(`${url}/play/${slug}`, { waitUntil: "load", timeout: 90_000 });
    const intro = page.getByRole("dialog", { name: /tela de apresentação/ });
    if (await intro.waitFor({ timeout: 90_000 }).then(() => true, () => false)) {
      const start = intro.getByRole("button", { name: START_ANY }).first();
      if (await start.count()) await start.click({ timeout: 30_000 }).catch(() => start.click({ force: true, timeout: 10_000 }).catch(() => (note = "start click failed")));
      else note = "no start button";
    } else note = "intro not shown";
    await page.waitForTimeout(playMs);
    await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});
    const hits = (await Promise.all(bodies)).filter((h): h is string => h !== null);
    return { slug, sockets, forbidden, sentinelChunks: slug === home ? [] : hits, scripts, requests, note: slug === home && hits.length ? `${note}${note ? "; " : ""}own chunks carry the sentinel (${hits.length})` : note };
  } finally {
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch({ args: BROWSER_ARGS });
  const results: Check[] = [];
  try {
    const queue = [home, ...slugs.filter((s) => s !== home)];
    const work = async () => {
      for (let slug = queue.shift(); slug; slug = queue.shift()) results.push(await check(browser, slug));
    };
    await Promise.all(Array.from({ length: workers }, work));
  } finally {
    await browser.close();
  }
  results.sort((a, b) => (a.slug === home ? -1 : b.slug === home ? 1 : a.slug < b.slug ? -1 : 1));
  const lines = [`${url}  forbid ${forbid}  sentinels ${sentinels.map((s) => JSON.stringify(s)).join(", ")}  viewport ${viewport}, ${playMs} ms after start`];
  let failed = 0;
  for (const r of results) {
    const ok = !r.sockets.length && !r.forbidden.length && !r.sentinelChunks.length;
    if (!ok) failed += 1;
    lines.push(`${ok ? "PASS" : "FAIL"} /play/${r.slug}: ${r.sockets.length} websocket(s), ${r.forbidden.length} forbidden request(s), ${r.slug === home ? "sentinel check skipped (own page)" : `${r.sentinelChunks.length} chunk(s) with sentinels`}, ${r.scripts} scripts, ${r.requests} requests${r.note ? ` (${r.note})` : ""}`);
    for (const s of r.sockets) lines.push(`    websocket ${s}`);
    for (const f of r.forbidden) lines.push(`    forbidden ${f}`);
    for (const c of r.sentinelChunks) lines.push(`    ${c}`);
  }
  lines.push(failed ? `${failed} page(s) failed` : "all pages isolated");
  console.log(lines.join("\n"));
  if (outName) {
    const dir = resolve(HERE, "out", "isolation");
    await mkdir(dir, { recursive: true });
    await writeFile(resolve(dir, `${outName}.txt`), `${lines.join("\n")}\n`);
  }
  process.exit(failed ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
