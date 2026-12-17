import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type BrowserContext, type Page } from "playwright";
import type * as Shared from "./tapes.mts";

const { BROWSER_ARGS, option } = (await import(new URL("./tapes.mts", import.meta.url).href)) as typeof Shared;

const here = dirname(fileURLToPath(import.meta.url));
const URL_BASE = option("url", "http://localhost:7805");
const LAG = Number(option("lag", "0"));
const JITTER = Number(option("jitter", "0"));
const OUT = join(here, "out", option("out", "online-play"));
const SHOT_EVERY = Number(option("shots", "4000"));
const ROUND_LIMIT = Number(option("limit", "300000"));
const PHONE = option("phone", "") === "1";
const [VW, VH] = option("size", "1280x800").split("x").map(Number);
mkdirSync(OUT, { recursive: true });

type Player = { name: string; context: BrowserContext; page: Page; errors: string[]; shots: number; wire: { seat: number; presses: number; windups: number; throws: number } };

function ordered() {
  let last = 0;
  return (run: () => void) => {
    const at = Math.max(last, performance.now() + LAG + Math.random() * JITTER);
    last = at;
    setTimeout(run, at - performance.now());
  };
}

const browser = await chromium.launch({ args: [...BROWSER_ARGS, "--mute-audio"] });

async function open(name: string, url: string, phone: boolean): Promise<Player> {
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: VW, height: VH } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !/503|metrics/.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  if (LAG || JITTER) {
    await page.routeWebSocket(/\/ws$/, (ws) => {
      const server = ws.connectToServer();
      const up = ordered();
      const down = ordered();
      ws.onMessage((m) => up(() => server.send(m)));
      server.onMessage((m) => down(() => ws.send(m)));
      ws.onClose(() => server.close());
      server.onClose(() => ws.close());
    });
  }
  await page.addInitScript(() => {
    type Scene = { sys: { settings: { key: string } }; scene: { isActive(): boolean }; err?: { x: number; y: number }; local?: { p: object }[]; byId?: Map<number, object>; fighters?: { kid: string; hp: number; alive: boolean }[] };
    type Net = { errs: number[]; expired: number; adopted: number; seen: WeakSet<object>; ids: WeakSet<object> };
    const w = window as unknown as { __frames: number; __game: { scene: { getScene(key: string): Scene | null } } | null; __net: Net };
    w.__frames = 0;
    w.__game = null;
    w.__net = { errs: [], expired: 0, adopted: 0, seen: new WeakSet(), ids: new WeakSet() };
    const bind = Function.prototype.bind;
    Function.prototype.bind = function (this: unknown, thisArg: unknown, ...rest: unknown[]) {
      const g = thisArg as { registry?: unknown; scene?: unknown; loop?: unknown; config?: unknown } | null;
      if (!w.__game && g && typeof g === "object" && g.registry && g.scene && g.loop && g.config) w.__game = g as unknown as typeof w.__game;
      return bind.call(this as (...a: unknown[]) => unknown, thisArg, ...rest);
    } as typeof Function.prototype.bind;
    let watched: object[] = [];
    const tick = () => {
      w.__frames += 1;
      const s = w.__game?.scene.getScene("online");
      if (s && s.scene.isActive() && s.err) {
        w.__net.errs.push(Math.hypot(s.err.x, s.err.y));
        const local = (s.local ?? []).map((e) => e.p);
        for (const p of local) w.__net.seen.add(p);
        for (const p of s.byId?.values() ?? []) w.__net.ids.add(p);
        for (const p of watched) {
          if (local.includes(p)) continue;
          if (w.__net.ids.has(p)) w.__net.adopted += 1;
          else w.__net.expired += 1;
        }
        watched = local;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const wire = { seat: -1, presses: 0, windups: 0, throws: 0 };
  let press = 0;
  page.on("websocket", (ws) => {
    ws.on("framereceived", (f) => {
      try {
        const m = JSON.parse(String(f.payload));
        if (m.k === "welcome") wire.seat = m.seat;
        if (m.k === "m" && m.d.t === "e") for (const e of m.d.e) if (e.k === wire.seat && (e.e === "windup" || e.e === "throw")) wire[e.e === "windup" ? "windups" : "throws"] += 1;
      } catch {}
    });
    ws.on("framesent", (f) => {
      try {
        const m = JSON.parse(String(f.payload));
        if (m.k !== "m") return;
        for (const s of m.d.st) if (s[2] !== press) {
          press = s[2];
          wire.presses += 1;
        }
      } catch {}
    });
  });
  await page.goto(url);
  return { name, context, page, errors, shots: 0, wire };
}

async function shot(p: Player, label: string) {
  p.shots += 1;
  await p.page.screenshot({ path: join(OUT, `${p.name}-${String(p.shots).padStart(2, "0")}-${label}.png`) });
}

async function fps(p: Player, ms: number) {
  const a = await p.page.evaluate(() => (window as unknown as { __frames: number }).__frames);
  await p.page.waitForTimeout(ms);
  const b = await p.page.evaluate(() => (window as unknown as { __frames: number }).__frames);
  return Math.round(((b - a) * 1000) / ms);
}

const KEYS = ["KeyW", "KeyA", "KeyS", "KeyD"];

async function drive(p: Player, until: () => boolean) {
  await p.page.focus("[data-pad-stage]").catch(() => {});
  let held: string | null = null;
  while (!until()) {
    await p.page
      .evaluate(() => {
        const stage = document.querySelector<HTMLElement>("[data-pad-stage]");
        if (stage && document.activeElement !== stage) stage.focus();
      })
      .catch(() => {});
    if (held) await p.page.keyboard.up(held);
    held = Math.random() < 0.8 ? KEYS[Math.floor(Math.random() * KEYS.length)] : null;
    if (held) await p.page.keyboard.down(held);
    if (Math.random() < 0.55) {
      await p.page.keyboard.down("Space");
      await p.page.waitForTimeout(220);
      await p.page.keyboard.up("Space");
    }
    await p.page.waitForTimeout(120 + Math.random() * 220);
  }
  if (held) await p.page.keyboard.up(held);
}

async function tapDrive(p: Player, until: () => boolean) {
  const box = await p.page.locator("canvas").first().boundingBox();
  if (!box) return;
  while (!until()) {
    const x = box.x + box.width * (0.2 + Math.random() * 0.6);
    const y = box.y + box.height * (0.45 + Math.random() * 0.4);
    await p.page.touchscreen.tap(x, y);
    await p.page.waitForTimeout(500 + Math.random() * 500);
  }
}

const collect = () =>
  Promise.all(
  players.map((p) =>
    p.page.evaluate(() => {
      const w = window as unknown as { __net: { errs: number[]; expired: number; adopted: number }; __game: { scene: { getScene(key: string): { fighters?: { kid: string; hp: number; alive: boolean }[] } | null } } | null };
      const errs = w.__net.errs.slice().sort((x, y) => x - y);
      const pick = (q: number) => Math.round((errs[Math.floor(errs.length * q)] ?? 0) * 10) / 10;
      const fighters = w.__game?.scene.getScene("online")?.fighters ?? [];
      return { frames: errs.length, errP50: pick(0.5), errP95: pick(0.95), errMax: pick(0.999), adopted: w.__net.adopted, expired: w.__net.expired, final: fighters.map((f) => `${f.kid}:${f.alive ? f.hp : "out"}`).join(" ") };
    }),
  ),
);

const report: Record<string, unknown> = { lag: LAG, jitter: JITTER, phone: PHONE };
const a = await open("a", `${URL_BASE}/play/pajama-war/online`, false);
await a.page.waitForURL(/room=/, { timeout: 60000 });
const room = new URL(a.page.url()).searchParams.get("room")!;
report.room = room;
const b = await open("b", `${URL_BASE}/play/pajama-war/online?room=${room}`, PHONE);
const players = [a, b];
for (const p of players) await p.page.getByRole("button", { name: /Efeitos sonoros ligados/ }).click({ timeout: 60000 }).catch(() => {});
await a.page.getByRole("button", { name: /Iniciar partida/ }).waitFor({ timeout: 60000 });
await b.page.waitForTimeout(1500);
await shot(a, "lobby");
await shot(b, "lobby");
await a.page.getByRole("button", { name: /Iniciar partida/ }).click();
const startedAt = performance.now();
await a.page.waitForTimeout(3500);
let over = false;
const ended = Promise.race(players.map((p) => p.page.getByText(/Fim da rodada/).first().waitFor({ timeout: ROUND_LIMIT }))).then(
  async () => {
    report.roundMs = Math.round(performance.now() - startedAt);
    report.net = await collect();
    report.resultSeen = await Promise.all(players.map((p) => p.page.getByText(/Fim da rodada/).first().isVisible().catch(() => false)));
    over = true;
  },
  () => (over = true),
);
const shooting = (async () => {
  let n = 0;
  while (!over) {
    n += 1;
    await Promise.all(players.map((p) => shot(p, `play${n}`)));
    for (let w = 0; w < SHOT_EVERY && !over; w += 250) await a.page.waitForTimeout(250);
  }
})();
const measured = Promise.all(players.map((p) => fps(p, 3000))).then((list) => (report.fps = list));
await Promise.all([drive(a, () => over), PHONE ? tapDrive(b, () => over) : drive(b, () => over), ended, shooting, measured]);
await a.page.waitForTimeout(800);
await Promise.all(players.map((p) => shot(p, "result")));
report.wire = players.map((p) => p.wire);
report.errors = Object.fromEntries(players.map((p) => [p.name, p.errors.slice(0, 10)]));
await browser.close();
writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
