import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { firstsIn, MAX_BATCH_EVENTS, metricRows, type CountedEvent, type MetricBatch } from "@/lib/metrics/events";
import { missionDay } from "@/lib/missions/calendar";
import type { Db, Tx } from "./db";
import { addressKey } from "./http";
import { consume, LIMITS } from "./rate-limit";
import { readTicket } from "./tickets";

type Env = Record<string, string | undefined>;

const DAY_MS = 24 * 60 * 60 * 1000;

export const OWNER_COOKIE = "c404_owner";
export const OWNER_DAYS = 400;
export const NETWORK_EXCLUSION_DAYS = 30;
export const RECEIPT_DAYS = 2;

const MIN_OWNER_KEY = 24;
const OWNER_TOKEN = /^(\d{13})\.([A-Za-z0-9_-]{43})$/;

const ticket = z.string().min(16).max(1024);

const eventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("visit"), daily: z.boolean(), first: z.boolean() }).strict(),
  z.object({ type: z.literal("start"), ticket, first: z.boolean(), firstInGame: z.boolean(), daily: z.boolean() }).strict(),
  z.object({ type: z.literal("finish"), ticket }).strict(),
]);

export const batchSchema = z
  .object({ batch: z.string().uuid(), events: z.array(eventSchema).min(1).max(MAX_BATCH_EVENTS) })
  .strict();

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|python|curl|wget|axios|node-fetch|undici|playwright|puppeteer|selenium|phantom/i;

export function isBot(userAgent: string | null) {
  return !userAgent || BOT.test(userAgent);
}

export function collecting(env: Env = process.env) {
  return !env.VERCEL_ENV || env.VERCEL_ENV === "production";
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function ownerKey(env: Env) {
  const key = env.METRICS_OWNER_KEY?.trim() ?? "";
  return key.length >= MIN_OWNER_KEY ? key : null;
}

export function ownerKeyMatches(given: unknown, env: Env = process.env) {
  const expected = ownerKey(env);
  if (!expected || typeof given !== "string" || given.length > 256) return false;
  return timingSafeEqual(digest(given), digest(expected));
}

function ownerSignature(secret: string, expires: number, key: string) {
  return createHmac("sha256", secret).update(`metrics-owner:${expires}:${digest(key).toString("hex")}`).digest("base64url");
}

function cookieValue(request: Request, name: string) {
  for (const part of request.headers.get("cookie")?.split(";") ?? []) {
    const index = part.indexOf("=");
    if (index > 0 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
}

function secureFlag() {
  return process.env.NODE_ENV === "production" ? "; Secure" : "";
}

export function ownerCookie(secret: string, now: Date, env: Env = process.env) {
  const key = ownerKey(env);
  if (!key) throw new Error("METRICS_OWNER_KEY is not set");
  const expires = now.getTime() + OWNER_DAYS * DAY_MS;
  const value = `${expires}.${ownerSignature(secret, expires, key)}`;
  return `${OWNER_COOKIE}=${value}; Path=/api/metrics; Max-Age=${OWNER_DAYS * 24 * 60 * 60}; HttpOnly; SameSite=Strict${secureFlag()}`;
}

export function clearedOwnerCookie() {
  return `${OWNER_COOKIE}=; Path=/api/metrics; Max-Age=0; HttpOnly; SameSite=Strict${secureFlag()}`;
}

export function isOwner(request: Request, secret: string, now: Date, env: Env = process.env) {
  const key = ownerKey(env);
  const match = OWNER_TOKEN.exec(cookieValue(request, OWNER_COOKIE) ?? "");
  if (!key || !match) return false;
  const expires = Number(match[1]);
  if (expires <= now.getTime()) return false;
  const expected = Buffer.from(ownerSignature(secret, expires, key));
  const given = Buffer.from(match[2]);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function networkExclusion(db: Db, address: string, now: Date) {
  const row = await db.metricExclusion.findUnique({ where: { addressKey: address } });
  return row && row.expiresAt > now ? row.expiresAt : null;
}

export async function excludeNetwork(db: Db, address: string, now: Date) {
  const expiresAt = new Date(now.getTime() + NETWORK_EXCLUSION_DAYS * DAY_MS);
  await db.metricExclusion.upsert({ where: { addressKey: address }, create: { addressKey: address, expiresAt }, update: { expiresAt } });
  return expiresAt;
}

export async function includeNetwork(db: Db, address: string) {
  await db.metricExclusion.deleteMany({ where: { addressKey: address } });
}

type Pending = { event: CountedEvent; receipt: string | null };

function verify(batch: MetricBatch, secret: string, now: Date): Pending[] {
  const out: Pending[] = [];
  for (const event of batch.events) {
    if (event.type === "visit") {
      out.push({ event, receipt: null });
      continue;
    }
    const check = readTicket(secret, event.ticket, now.getTime());
    if (!check.ok) continue;
    const game = check.ticket.game;
    if (event.type === "start") out.push({ event: { type: "start", game, first: event.first, firstInGame: event.firstInGame, daily: event.daily }, receipt: `s:${check.ticket.id}` });
    else out.push({ event: { type: "finish", game }, receipt: `f:${check.ticket.id}` });
  }
  return out;
}

async function claim(tx: Tx, keys: string[]) {
  const rows = await tx.$queryRaw<{ key: string }[]>`
    INSERT INTO metric_receipts (key) SELECT unnest(${keys}::varchar[])
    ON CONFLICT (key) DO NOTHING
    RETURNING key`;
  return new Set(rows.map((row) => row.key));
}

export type Dropped = "preview" | "bot" | "owner" | "limit" | "repeat";

export type Collected = { counted: true } | { counted: false; dropped: Dropped };

export async function collect(db: Db, input: { batch: MetricBatch; request: Request; secret: string; now: Date; env?: Env }): Promise<Collected> {
  const { batch, request, secret, now } = input;
  const env = input.env ?? process.env;
  const drop = (dropped: Dropped): Collected => ({ counted: false, dropped });
  if (!collecting(env)) return drop("preview");
  if (isBot(request.headers.get("user-agent"))) return drop("bot");
  if (isOwner(request, secret, now, env)) return drop("owner");
  const address = addressKey(request, secret);
  if (await networkExclusion(db, address, now)) return drop("owner");
  if (!(await consume(db, LIMITS.metrics, address, now, batch.events.length)).ok) return drop("limit");
  const firsts = firstsIn(batch.events);
  if (firsts > 0 && !(await consume(db, LIMITS.metricsFirsts, address, now, firsts)).ok) return drop("limit");
  const pending = verify(batch, secret, now);
  const batchKey = `b:${batch.batch}`;
  const day = missionDay(now);
  const counted = await db.$transaction(async (tx) => {
    const fresh = await claim(tx, [...new Set([batchKey, ...pending.flatMap((p) => (p.receipt ? [p.receipt] : []))])]);
    if (!fresh.has(batchKey)) return false;
    const rows = metricRows(pending.filter((p) => p.receipt === null || fresh.delete(p.receipt)).map((p) => p.event));
    for (const row of rows) {
      await tx.$executeRaw`
        INSERT INTO metric_days (day, metric, game, count) VALUES (${day}::date, ${row.metric}, ${row.game}, ${row.count})
        ON CONFLICT (day, metric, game) DO UPDATE SET count = metric_days.count + EXCLUDED.count`;
    }
    return true;
  });
  return counted ? { counted: true } : drop("repeat");
}
