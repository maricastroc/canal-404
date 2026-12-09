import { _electron as electron, expect, test, type ElectronApplication, type Page } from "@playwright/test";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const APP = join(__dirname, "..", "app");
const API = process.env.CANAL404_E2E_API;
const GAMES = ["bad-ideas-lab", "dead-end-street", "downhill-derby", "food-fight", "off-air-vacation", "operation-recess", "pajama-war", "past-bedtime", "talent-show"];

type Session = { app: ElectronApplication; page: Page; profile: string; errors: string[] };

async function open(api: string | null, profile = mkdtempSync(join(tmpdir(), "c404-desktop-"))): Promise<Session> {
  const app = await electron.launch({ args: [APP, "--mute-audio"], env: { ...process.env, CANAL404_API_ORIGIN: api ?? "", CANAL404_USER_DATA: profile } });
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().forEach((win) => win.webContents.setAudioMuted(true)));
  const page = await app.firstWindow();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.waitForLoadState("load");
  return { app, page, profile, errors };
}

function call(page: Page, path: string, init: { method?: string; body?: unknown } = {}) {
  return page.evaluate(
    async ({ path, init }) => {
      const response = await fetch(path, {
        method: init.method ?? "GET",
        headers: init.body === undefined ? undefined : { "content-type": "application/json" },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
        credentials: "same-origin",
        cache: "no-store",
      });
      return { status: response.status, data: (await response.json().catch(() => null)) as Record<string, unknown> | null };
    },
    { path, init },
  );
}

function logOf(profile: string) {
  const file = join(profile, "logs", "desktop.log");
  return existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>) : [];
}

test.describe("shell and security", () => {
  let session: Session;

  test.beforeAll(async () => {
    session = await open(null);
  });

  test.afterAll(async () => {
    await session.app.close();
  });

  test("serves the channel from the app scheme in both languages", async () => {
    const { page } = session;
    expect(page.url()).toMatch(/^app:\/\/canal404\/(pt-BR|en)\/$/);
    await page.goto("app://canal404/games/");
    await expect(page.locator("h1").first()).toHaveText("Catálogo de jogos");
    await page.goto("app://canal404/en/games/");
    await expect(page.locator("h1").first()).toBeVisible();
  });

  test("exposes only the desktop bridge to the page", async () => {
    const shape = await session.page.evaluate(() => ({ keys: Object.keys(window.canal404Desktop ?? {}).sort(), require: typeof (window as unknown as { require?: unknown }).require, process: typeof (window as unknown as { process?: unknown }).process }));
    expect(shape).toEqual({ keys: ["info", "os", "platform", "quit", "toggleFullscreen"], require: "undefined", process: "undefined" });
  });

  test("keeps the page off the network", async () => {
    const outcome = await session.page.evaluate(() =>
      fetch("https://example.com/", { mode: "no-cors" }).then(
        () => "reached",
        () => "blocked",
      ),
    );
    expect(outcome).toBe("blocked");
  });

  test("forwards only allowed API calls", async () => {
    const { page, profile } = session;
    const cases: [string, string, number, unknown?][] = [
      ["/api/metrics/owner", "GET", 403],
      ["/api/cron/cleanup", "GET", 403],
      ["/api/status", "DELETE", 405],
      ["/api/leaderboards?game=downhill-derby&evil=1", "GET", 400],
      ["/api/leaderboards?game=%3Cscript%3E", "GET", 400],
      ["/api/players/recover", "POST", 413, { code: "x".repeat(400) }],
      ["/api/../api/metrics/owner", "GET", 403],
    ];
    for (const [path, method, status, body] of cases) expect((await call(page, path, { method, body })).status, `${method} ${path}`).toBe(status);
    expect((await call(page, "/api/status")).status).toBe(503);
    expect(logOf(profile).filter((entry) => entry.kind === "api" && entry.reason).length).toBeGreaterThanOrEqual(cases.length);
  });

  test("loads and starts every game", async () => {
    const { page, errors } = session;
    for (const slug of GAMES) {
      errors.length = 0;
      await page.goto(`app://canal404/play/${slug}/`);
      await page.waitForTimeout(3000);
      await expect(page.getByRole("button", { name: /Tentar de novo/ }), slug).toHaveCount(0);
      const start = page.locator("button", { hasText: /^\s*(Jogar|Começar|Continuar)/ }).first();
      if (await start.count()) await start.click();
      await expect(page.locator("canvas").first(), slug).toBeVisible();
      expect(errors.filter((error) => !/Failed to load resource|example\.com/.test(error)), slug).toEqual([]);
    }
  });
});

test.describe("board through the proxy", () => {
  test.skip(!API, "set CANAL404_E2E_API to run against a local API");

  test("joins, keeps the session private and restores it with a recovery code", async () => {
    const first = await open(API!);
    const { page } = first;
    expect((await call(page, "/api/status")).data).toEqual({ status: "online" });
    const nickname = `desk${Math.floor(Math.random() * 9000 + 1000)}`;
    expect((await call(page, "/api/players", { method: "POST", body: { nickname } })).status).toBe(201);
    expect(await page.evaluate(() => document.cookie)).toBe("");
    const ticket = await call(page, "/api/runs/tickets", { method: "POST", body: { game: "food-fight" } });
    expect(ticket.status).toBe(201);
    const stale = await call(page, "/api/runs/tickets", { method: "POST", body: { game: "food-fight", judge: "000000000000" } });
    expect(stale.data).toMatchObject({ error: { code: "outdated", game: "food-fight" } });
    const recovery = await call(page, "/api/players/me/recovery", { method: "POST", body: {} });
    const code = recovery.data?.code as string;
    expect(code).toEqual(expect.any(String));
    const sent = await page.evaluate(() => fetch("/api/metrics", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ batch: [] }) }).then((response) => response.status));
    expect(sent).toBeLessThan(500);
    await first.app.close();
    expect(readFileSync(join(first.profile, "player.bin")).toString("latin1")).not.toMatch(/[A-Za-z0-9_-]{43}/);

    const again = await open(API!, first.profile);
    expect(((await call(again.page, "/api/players/me")).data?.player as { nickname?: string } | null)?.nickname).toBe(nickname);
    await again.app.close();

    const other = await open(API!);
    expect((await call(other.page, "/api/players/me")).data?.player).toBeNull();
    const restored = await call(other.page, "/api/players/recover", { method: "POST", body: { code } });
    expect((restored.data?.player as { nickname?: string }).nickname).toBe(nickname);
    await other.app.close();
  });
});
