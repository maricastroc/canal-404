import type { PlacedPart } from "@/games/bad-ideas-lab/geometry";
import { labScore, LEVELS as LAB_LEVELS, starsFor } from "@/games/bad-ideas-lab/levels";
import { simulateLab } from "@/games/bad-ideas-lab/sim";
import { boardId, type GameSlug, type RunClaim } from "@/lib/competition/rules";
import { nicknameKey } from "@/lib/competition/nickname";
import { missionByKey } from "@/lib/missions/catalog";
import { getDb, type Db } from "./db";
import { hashToken, newToken, saveWithFreeTag } from "./identity";
import { issueTicket } from "./tickets";

export const TEST_SECRET = "test-secret-for-canal-404-competition-0123456789";

export const hasTestDb = Boolean(process.env.TEST_DATABASE_URL);

export function testDb(): Db {
  return getDb(process.env.TEST_DATABASE_URL!);
}

export async function resetDb(db: Db) {
  await db.$executeRawUnsafe(
    'TRUNCATE TABLE "challenge_entries", "personal_bests", "runs", "player_achievements", "daily_challenges", "rate_limits", "players", "metric_days", "metric_exclusions", "metric_receipts" RESTART IDENTITY CASCADE',
  );
}

export async function makePlayer(db: Db, nickname = "Pato Veloz", status: "active" | "hidden" | "banned" = "active") {
  const token = newToken();
  const key = nicknameKey(nickname);
  const player = await saveWithFreeTag(db, key, (tag) => db.player.create({ data: { tokenHash: hashToken(token), nickname, nicknameKey: key, tag, status } }));
  return { player, token };
}

export function ticketFor(game: GameSlug, level: string | null, playerId: string | null, issuedAt: number, mission: string | null = null) {
  return issueTicket(TEST_SECRET, { game, level, playerId, now: issuedAt, mission });
}

function snapshotOf(def: NonNullable<ReturnType<typeof missionByKey>>) {
  return { title: def.title, objective: def.objective, goal: def.goal, ranked: def.ranked, ...(def.measure ? { measure: def.measure } : {}), ...(def.setup ? { setup: def.setup } : {}) };
}

export async function scheduleMission(db: Db, day: string, key: string) {
  const def = missionByKey(key)!;
  return db.dailyChallenge.upsert({
    where: { id: day },
    create: { id: day, key, game: def.game, level: def.level ?? "-", seed: 1, rulesVersion: def.version, variant: snapshotOf(def) },
    update: { key, game: def.game, level: def.level ?? "-", rulesVersion: def.version, variant: snapshotOf(def) },
  });
}

export function lunchClaim(overrides: Record<string, number> = {}): RunClaim {
  const s = { hits: 30, hitPoints: 4800, interrupts: 2, interruptPoints: 400, comboPoints: 900, lives: 1, hitsTaken: 2, lunchLadyHits: 1, bestStreak: 6, throws: 44, timeMs: 75_000, ...overrides };
  const won = s.lives > 0;
  const score = Math.max(0, s.hitPoints + s.interruptPoints + s.comboPoints + (won ? s.lives * 300 : 0) + (won && s.hitsTaken === 0 && s.hits >= 20 ? 500 : 0) - s.lunchLadyHits * 200);
  return { won, score, stars: won ? (score >= 12500 ? 3 : score >= 9500 ? 2 : 1) : 0, stats: s };
}

export function boardOf(game: GameSlug, level: string | null) {
  return boardId(game, level);
}

export function labClaim(level: string, parts: PlacedPart[], options: { steps?: number; runs?: number } = {}): RunClaim {
  const def = LAB_LEVELS.find((l) => l.id === level)!;
  const total = Object.values(def.inventory).reduce((a, b) => a + (b ?? 0), 0);
  const runs = options.runs ?? 2;
  const steps = options.steps ?? simulateLab(def, parts).steps;
  return {
    won: true,
    score: labScore(total, parts.length, runs),
    stars: starsFor(parts.length, def.par),
    stats: { parts: parts.length, inventory: total, par: def.par, runs, steps },
    replay: { kind: "lab-placements", version: 1, parts },
  };
}

export function apiRequest(path: string, init: { method?: string; body?: unknown; cookie?: string; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { host: "localhost:4404", ...init.headers };
  if (init.body !== undefined) headers["content-type"] = "application/json";
  if (init.cookie) headers.cookie = init.cookie;
  return new Request(`http://localhost:4404${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : typeof init.body === "string" ? init.body : JSON.stringify(init.body),
  });
}

export function cookieFrom(response: Response) {
  const raw = response.headers.get("set-cookie");
  return raw ? raw.split(";")[0] : undefined;
}
