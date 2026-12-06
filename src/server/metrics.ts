import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { GAME_SLUGS } from "@/lib/competition/rules";
import { firstsIn, MAX_BATCH_EVENTS, metricRows, type MetricBatch } from "@/lib/metrics/events";
import { missionDay } from "@/lib/missions/calendar";
import type { Db } from "./db";
import { consume, LIMITS } from "./rate-limit";

const DAY_MS = 24 * 60 * 60 * 1000;

export const OWNER_EXCLUSION_DAYS = 30;

const MIN_OWNER_KEY = 24;

const game = z.enum(GAME_SLUGS);

const eventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("visit"), first: z.boolean() }).strict(),
  z.object({ type: z.literal("start"), game, first: z.boolean(), firstInGame: z.boolean(), firstToday: z.boolean() }).strict(),
  z.object({ type: z.literal("finish"), game }).strict(),
]);

export const batchSchema = z
  .object({ batch: z.string().uuid(), events: z.array(eventSchema).min(1).max(MAX_BATCH_EVENTS) })
  .strict();

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|python|curl|wget|axios|node-fetch|undici|playwright|puppeteer|selenium|phantom/i;

export function isBot(userAgent: string | null) {
  return !userAgent || BOT.test(userAgent);
}

export function collecting(env: Record<string, string | undefined> = process.env) {
  return !env.VERCEL_ENV || env.VERCEL_ENV === "production";
}

export function ownerKeyMatches(given: unknown, env: Record<string, string | undefined> = process.env) {
  const expected = env.METRICS_OWNER_KEY?.trim() ?? "";
  if (expected.length < MIN_OWNER_KEY || typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function excludeOwner(db: Db, address: string, now: Date) {
  const expiresAt = new Date(now.getTime() + OWNER_EXCLUSION_DAYS * DAY_MS);
  await db.metricExclusion.upsert({ where: { addressKey: address }, create: { addressKey: address, expiresAt }, update: { expiresAt } });
  return expiresAt;
}

async function excluded(db: Db, address: string, now: Date) {
  const row = await db.metricExclusion.findUnique({ where: { addressKey: address } });
  return Boolean(row && row.expiresAt > now);
}

export type Dropped = "preview" | "bot" | "owner" | "limit" | "repeat";

export async function collect(db: Db, input: { batch: MetricBatch; address: string; userAgent: string | null; now: Date; env?: Record<string, string | undefined> }): Promise<{ counted: true } | { counted: false; dropped: Dropped }> {
  const { batch, address, now } = input;
  if (!collecting(input.env)) return { counted: false, dropped: "preview" };
  if (isBot(input.userAgent)) return { counted: false, dropped: "bot" };
  if (await excluded(db, address, now)) return { counted: false, dropped: "owner" };
  if ((await consume(db, LIMITS.metricsBatch, batch.batch, now)).count > 1) return { counted: false, dropped: "repeat" };
  if (!(await consume(db, LIMITS.metrics, address, now, batch.events.length)).ok) return { counted: false, dropped: "limit" };
  const firsts = firstsIn(batch.events);
  if (firsts > 0 && !(await consume(db, LIMITS.metricsFirsts, address, now, firsts)).ok) return { counted: false, dropped: "limit" };
  const rows = metricRows(batch.events);
  const day = missionDay(now);
  await db.$transaction(
    rows.map((row) =>
      db.$executeRaw`
        INSERT INTO metric_days (day, metric, game, count) VALUES (${day}::date, ${row.metric}, ${row.game}, ${row.count})
        ON CONFLICT (day, metric, game) DO UPDATE SET count = metric_days.count + EXCLUDED.count`,
    ),
  );
  return { counted: true };
}
